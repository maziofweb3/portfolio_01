import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import { getSupabaseAdmin } from "@/lib/supabase/server";
import {
  ALL_MCP_SCOPES,
  isMcpScope,
  type McpScope,
} from "@/lib/mcp/catalog";

export type McpTokenRecord = {
  id: string;
  name: string;
  token_prefix: string;
  scopes: McpScope[];
  created_by: string | null;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
};

export type VerifiedMcpToken = {
  id: string | null;
  name: string;
  tokenPrefix: string;
  scopes: McpScope[];
  source: "database" | "environment";
};

export type McpAuditRecord = {
  id: number;
  token_id: string | null;
  token_name: string | null;
  tool_name: string;
  status: "ok" | "error";
  duration_ms: number | null;
  error: string | null;
  args: Record<string, unknown> | null;
  created_at: string;
};

export class McpStoreNotConfiguredError extends Error {
  constructor() {
    super(
      "MCP tables are not installed yet. Apply supabase/migrations/20261225000000_add_mcp_tables.sql in Supabase, then refresh this page."
    );
    this.name = "McpStoreNotConfiguredError";
  }
}

type SupabaseErrorLike = {
  code?: string;
  message?: string;
  details?: string;
};

const TOKEN_PREFIX_PATTERN = /^mz_mcp_([a-f0-9]{10})_([A-Za-z0-9_-]{20,})$/;

function isMissingMcpTable(error: unknown) {
  const err = (error ?? {}) as SupabaseErrorLike;
  const message = `${err.message ?? ""} ${err.details ?? ""}`;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    /mcp_tokens|mcp_audit_log/i.test(message) ||
    (/schema cache/i.test(message) && /mcp/i.test(message))
  );
}

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function normalizeScopes(value: unknown): McpScope[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry): entry is McpScope =>
      typeof entry === "string" && isMcpScope(entry)
  );
}

export async function listMcpTokens(): Promise<{
  configured: boolean;
  tokens: McpTokenRecord[];
  envTokenConfigured: boolean;
}> {
  const envTokenConfigured = Boolean(process.env.MCP_API_TOKEN?.trim());
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("mcp_tokens")
      .select(
        "id,name,token_prefix,scopes,created_by,created_at,last_used_at,revoked_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      if (isMissingMcpTable(error)) {
        return { configured: false, tokens: [], envTokenConfigured };
      }
      throw new Error(error.message);
    }

    const tokens = (data ?? []).map((row) => ({
      ...(row as Omit<McpTokenRecord, "scopes">),
      scopes: normalizeScopes((row as { scopes?: unknown }).scopes),
    }));
    return { configured: true, tokens, envTokenConfigured };
  } catch (error) {
    if (isMissingMcpTable(error)) {
      return { configured: false, tokens: [], envTokenConfigured };
    }
    throw error;
  }
}

export async function createMcpToken(input: {
  name: string;
  scopes: McpScope[];
  createdBy?: string | null;
}): Promise<{ token: string; record: McpTokenRecord }> {
  const name = input.name.trim();
  if (!name) throw new Error("Token name is required");
  const scopes = Array.from(new Set(input.scopes));
  if (scopes.length === 0) throw new Error("Pick at least one scope");
  if (scopes.some((scope) => !isMcpScope(scope))) {
    throw new Error("Unknown scope");
  }

  const prefix = randomBytes(5).toString("hex");
  const secret = randomBytes(32).toString("base64url");
  const token = `mz_mcp_${prefix}_${secret}`;
  const tokenHash = sha256(token);

  const { data, error } = await getSupabaseAdmin()
    .from("mcp_tokens")
    .insert({
      name,
      token_prefix: prefix,
      token_hash: tokenHash,
      scopes,
      created_by: input.createdBy ?? null,
    })
    .select(
      "id,name,token_prefix,scopes,created_by,created_at,last_used_at,revoked_at"
    )
    .single();

  if (error) {
    if (isMissingMcpTable(error)) throw new McpStoreNotConfiguredError();
    throw new Error(error.message);
  }

  return {
    token,
    record: {
      ...(data as Omit<McpTokenRecord, "scopes">),
      scopes: normalizeScopes((data as { scopes?: unknown }).scopes),
    },
  };
}

export async function revokeMcpToken(id: string): Promise<McpTokenRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("mcp_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .select(
      "id,name,token_prefix,scopes,created_by,created_at,last_used_at,revoked_at"
    )
    .single();

  if (error) {
    if (isMissingMcpTable(error)) throw new McpStoreNotConfiguredError();
    throw new Error(error.message);
  }

  return {
    ...(data as Omit<McpTokenRecord, "scopes">),
    scopes: normalizeScopes((data as { scopes?: unknown }).scopes),
  };
}

export async function verifyMcpToken(
  token: string | null | undefined
): Promise<VerifiedMcpToken | null> {
  const value = token?.trim();
  if (!value) return null;

  const envToken = process.env.MCP_API_TOKEN?.trim();
  if (envToken && safeEqual(value, envToken)) {
    return {
      id: null,
      name: "Environment token",
      tokenPrefix: "env",
      scopes: [...ALL_MCP_SCOPES],
      source: "environment",
    };
  }

  const match = value.match(TOKEN_PREFIX_PATTERN);
  if (!match) return null;
  const [, prefix] = match;

  try {
    const { data, error } = await getSupabaseAdmin()
      .from("mcp_tokens")
      .select("id,name,token_prefix,token_hash,scopes,revoked_at")
      .eq("token_prefix", prefix)
      .maybeSingle();

    if (error) {
      if (!isMissingMcpTable(error)) {
        console.error("MCP token lookup failed:", error.message);
      }
      return null;
    }
    if (!data || data.revoked_at) return null;

    const expectedHash = String(data.token_hash ?? "");
    const suppliedHash = sha256(value);
    if (!expectedHash || !safeEqual(suppliedHash, expectedHash)) return null;

    // Best-effort activity timestamp; never block auth on this write.
    void getSupabaseAdmin()
      .from("mcp_tokens")
      .update({ last_used_at: new Date().toISOString() })
      .eq("id", data.id)
      .then(({ error: updateError }) => {
        if (updateError) {
          console.warn("MCP last_used_at update failed:", updateError.message);
        }
      });

    return {
      id: String(data.id),
      name: String(data.name ?? "MCP token"),
      tokenPrefix: String(data.token_prefix ?? prefix),
      scopes: normalizeScopes(data.scopes),
      source: "database",
    };
  } catch (error) {
    console.error("MCP token verification error:", error);
    return null;
  }
}

export function tokenHasScope(
  token: VerifiedMcpToken,
  scope: McpScope
): boolean {
  return token.scopes.includes(scope);
}

export function tokenHasAnyScope(
  token: VerifiedMcpToken,
  scopes: McpScope[]
): boolean {
  return scopes.some((scope) => tokenHasScope(token, scope));
}

export async function logMcpAudit(entry: {
  tokenId: string | null;
  tokenName: string;
  toolName: string;
  status: "ok" | "error";
  durationMs: number;
  error?: string | null;
  args?: Record<string, unknown> | null;
}) {
  try {
    const { error } = await getSupabaseAdmin()
      .from("mcp_audit_log")
      .insert({
        token_id: entry.tokenId,
        token_name: entry.tokenName,
        tool_name: entry.toolName,
        status: entry.status,
        duration_ms: Math.max(0, Math.round(entry.durationMs)),
        error: entry.error ? entry.error.slice(0, 500) : null,
        args: entry.args ?? null,
      });
    if (error && !isMissingMcpTable(error)) {
      console.warn("MCP audit log write failed:", error.message);
    }
  } catch (error) {
    console.warn("MCP audit log write failed:", error);
  }
}

export async function listMcpAudit(limit = 50): Promise<{
  configured: boolean;
  entries: McpAuditRecord[];
}> {
  const safeLimit = Math.min(200, Math.max(1, Math.round(limit)));
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("mcp_audit_log")
      .select(
        "id,token_id,token_name,tool_name,status,duration_ms,error,args,created_at"
      )
      .order("created_at", { ascending: false })
      .limit(safeLimit);

    if (error) {
      if (isMissingMcpTable(error)) return { configured: false, entries: [] };
      throw new Error(error.message);
    }

    return {
      configured: true,
      entries: (data ?? []) as McpAuditRecord[],
    };
  } catch (error) {
    if (isMissingMcpTable(error)) return { configured: false, entries: [] };
    throw error;
  }
}
