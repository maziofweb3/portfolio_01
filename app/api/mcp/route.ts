import { NextRequest, NextResponse } from "next/server";

import {
  MCP_PROMPTS,
  MCP_SERVER_NAME,
  MCP_SERVER_VERSION,
  MCP_TOOLS,
  MCP_TOOL_MAP,
  buildBlogPrompt,
  isPublicMcpTool,
} from "@/lib/mcp/catalog";
import {
  executeMcpTool,
  listMcpResources,
  readMcpResource,
} from "@/lib/mcp/handlers";
import {
  logMcpAudit,
  tokenHasAnyScope,
  verifyMcpToken,
  type VerifiedMcpToken,
} from "@/lib/mcp/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUPPORTED_PROTOCOL_VERSIONS = [
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
];
const LATEST_PROTOCOL_VERSION = SUPPORTED_PROTOCOL_VERSIONS[0];
const MAX_BODY_BYTES = 1_500_000;

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Authorization, Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};

type JsonRpcId = string | number | null;

type JsonRpcRequest = {
  jsonrpc?: unknown;
  id?: JsonRpcId;
  method?: unknown;
  params?: unknown;
};

type JsonRpcResponse = {
  jsonrpc: "2.0";
  id: JsonRpcId;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
};

function headers(extra?: Record<string, string>) {
  return {
    ...CORS_HEADERS,
    "Cache-Control": "no-store",
    ...extra,
  };
}

function rpcResult(id: JsonRpcId, result: unknown) {
  return { jsonrpc: "2.0" as const, id, result };
}

function rpcError(
  id: JsonRpcId,
  code: number,
  message: string,
  data?: unknown
): JsonRpcResponse {
  return {
    jsonrpc: "2.0",
    id,
    error: data === undefined ? { code, message } : { code, message, data },
  };
}

function sanitizeAuditArgs(value: unknown): Record<string, unknown> {
  const seen = new WeakSet<object>();
  const walk = (input: unknown, depth: number): unknown => {
    if (input === null || typeof input !== "object") {
      if (typeof input === "string") {
        return input.length > 400
          ? `${input.slice(0, 400)}… (${input.length} chars)`
          : input;
      }
      return input;
    }
    if (seen.has(input)) return "[circular]";
    seen.add(input);
    if (depth > 4) return "[depth limit]";
    if (Array.isArray(input)) {
      const items = input
        .slice(0, 25)
        .map((entry) => walk(entry, depth + 1));
      if (input.length > 25) items.push(`… ${input.length - 25} more`);
      return items;
    }
    const output: Record<string, unknown> = {};
    const entries = Object.entries(input as Record<string, unknown>).slice(
      0,
      40
    );
    for (const [key, entry] of entries) {
      output[key] = walk(entry, depth + 1);
    }
    return output;
  };
  const sanitized = walk(value, 0);
  if (sanitized && typeof sanitized === "object" && !Array.isArray(sanitized)) {
    const json = JSON.stringify(sanitized);
    if (json.length > 6000) {
      return {
        truncated: true,
        preview: json.slice(0, 6000),
      };
    }
    return sanitized as Record<string, unknown>;
  }
  return { value: sanitized };
}

function bearerToken(request: NextRequest) {
  const header = request.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

function negotiateProtocolVersion(params: unknown) {
  const requested =
    params && typeof params === "object"
      ? (params as { protocolVersion?: unknown }).protocolVersion
      : undefined;
  return typeof requested === "string" &&
    SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
    ? requested
    : LATEST_PROTOCOL_VERSION;
}

function visibleTools(token: VerifiedMcpToken | null) {
  if (!token) {
    return MCP_TOOLS.filter((tool) => isPublicMcpTool(tool.name));
  }
  return MCP_TOOLS.filter((tool) =>
    tokenHasAnyScope(token, tool.requiredScopes)
  );
}

async function auditToolCall(
  token: VerifiedMcpToken | null,
  entry: {
    toolName: string;
    status: "ok" | "error";
    durationMs: number;
    error?: string | null;
    args?: Record<string, unknown> | null;
  }
) {
  if (!token) return;
  await logMcpAudit({
    tokenId: token.id,
    tokenName: token.name,
    ...entry,
  });
}

async function handleToolsCall(
  id: JsonRpcId,
  params: unknown,
  token: VerifiedMcpToken | null
): Promise<JsonRpcResponse> {
  if (!params || typeof params !== "object") {
    return rpcError(id, -32602, "Invalid params: expected an object.");
  }
  const { name, arguments: rawArgs } = params as {
    name?: unknown;
    arguments?: unknown;
  };
  if (typeof name !== "string" || !name) {
    return rpcError(id, -32602, "Invalid params: tool name is required.");
  }
  const tool = MCP_TOOL_MAP.get(name);
  if (!tool) {
    return rpcError(id, -32602, `Unknown tool: ${name}`);
  }
  if (
    rawArgs !== undefined &&
    (rawArgs === null || typeof rawArgs !== "object" || Array.isArray(rawArgs))
  ) {
    return rpcError(id, -32602, "Invalid params: arguments must be an object.");
  }
  const args = (rawArgs ?? {}) as Record<string, unknown>;
  const startedAt = Date.now();

  if (!token) {
    if (!isPublicMcpTool(name)) {
      return rpcResult(id, {
        content: [
          {
            type: "text",
            text: "Error: Authentication required. Public MCP access is read-only and limited to published pages and posts. Create a token in /cms/mcp and send it as Authorization: Bearer <token> to use write tools.",
          },
        ],
        isError: true,
      });
    }
  } else if (!tokenHasAnyScope(token, tool.requiredScopes)) {
    const message = `This token does not have the required scope. Needed one of: ${tool.requiredScopes.join(", ")}.`;
    await auditToolCall(token, {
      toolName: name,
      status: "error",
      durationMs: Date.now() - startedAt,
      error: message,
      args: sanitizeAuditArgs(args),
    });
    return rpcResult(id, {
      content: [{ type: "text", text: `Error: ${message}` }],
      isError: true,
    });
  }

  try {
    const result = await executeMcpTool(name, args, token);
    await auditToolCall(token, {
      toolName: name,
      status: "ok",
      durationMs: Date.now() - startedAt,
      args: sanitizeAuditArgs(args),
    });
    const text = `${result.summary}\n\n${JSON.stringify(result.data, null, 2)}`;
    const response: Record<string, unknown> = {
      content: [{ type: "text", text }],
      isError: false,
    };
    if (
      result.data &&
      typeof result.data === "object" &&
      !Array.isArray(result.data)
    ) {
      response.structuredContent = result.data;
    }
    return rpcResult(id, response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Tool execution failed";
    await auditToolCall(token, {
      toolName: name,
      status: "error",
      durationMs: Date.now() - startedAt,
      error: message,
      args: sanitizeAuditArgs(args),
    });
    return rpcResult(id, {
      content: [{ type: "text", text: `Error: ${message}` }],
      isError: true,
    });
  }
}

async function handlePromptGet(
  id: JsonRpcId,
  params: unknown
): Promise<JsonRpcResponse> {
  if (!params || typeof params !== "object") {
    return rpcError(id, -32602, "Invalid params: expected an object.");
  }
  const { name, arguments: args } = params as {
    name?: unknown;
    arguments?: Record<string, unknown>;
  };
  if (name !== "write_blog_post") {
    return rpcError(id, -32602, `Unknown prompt: ${String(name)}`);
  }
  const topic = typeof args?.topic === "string" ? args.topic.trim() : "";
  if (!topic) {
    return rpcError(id, -32602, "Prompt argument 'topic' is required.");
  }
  const notes = typeof args?.notes === "string" ? args.notes : undefined;
  return rpcResult(id, {
    description:
      "Guided workflow for drafting and publishing a blog post via the portfolio CMS.",
    messages: [
      {
        role: "user",
        content: { type: "text", text: buildBlogPrompt(topic, notes) },
      },
    ],
  });
}

async function dispatch(
  message: JsonRpcRequest,
  token: VerifiedMcpToken | null
): Promise<JsonRpcResponse | null> {
  const hasId =
    Object.prototype.hasOwnProperty.call(message, "id") &&
    message.id !== undefined;
  const id: JsonRpcId = hasId
    ? (message.id as JsonRpcId)
    : null;

  if (
    !message ||
    typeof message !== "object" ||
    message.jsonrpc !== "2.0" ||
    typeof message.method !== "string"
  ) {
    return rpcError(id, -32600, "Invalid Request");
  }

  const { method, params } = message;

  // Notifications never receive a JSON-RPC response.
  if (!hasId || method.startsWith("notifications/")) {
    return null;
  }

  switch (method) {
    case "initialize": {
      const instructions = token
        ? [
            "Portfolio CMS & blog MCP for maziofweb3.online.",
            "Start with get_cms_overview or list_sections to understand available content.",
            "For blog writing: list_blogs → get_blog_post → create_blog_post / update_blog_post.",
            "Articles are Markdown saved directly to the live CMS. Use published=false for drafts.",
            "Use get_section before update_section so nested objects and arrays are preserved.",
            `Granted scopes: ${token.scopes.join(", ") || "none"}.`,
          ]
        : [
            "Portfolio CMS & blog MCP for maziofweb3.online.",
            "No Authorization header was sent: this is public read-only access.",
            "Use get_cms_overview, list_sections, get_section, list_blogs or get_blog_post to read public page content and published blog posts. Drafts, trash and write tools require a Bearer token from /cms/mcp.",
          ];
      return rpcResult(id, {
        protocolVersion: negotiateProtocolVersion(params),
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
          logging: {},
        },
        serverInfo: {
          name: MCP_SERVER_NAME,
          version: MCP_SERVER_VERSION,
        },
        instructions: instructions.join(" "),
      });
    }

    case "ping":
      return rpcResult(id, {});

    case "tools/list":
      return rpcResult(id, {
        tools: visibleTools(token).map((tool) => ({
          name: tool.name,
          title: tool.title,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: {
            readOnlyHint:
              tool.category === "discovery" ||
              tool.name.startsWith("list_") ||
              tool.name.startsWith("get_"),
            destructiveHint:
              tool.name === "delete_blog_post" || tool.name === "update_section",
            idempotentHint: !tool.name.startsWith("create_"),
          },
        })),
      });

    case "tools/call":
      return handleToolsCall(id, params, token);

    case "resources/list": {
      const resources = await listMcpResources(token);
      return rpcResult(id, { resources });
    }

    case "resources/templates/list":
      return rpcResult(id, {
        resourceTemplates: [
          {
            uriTemplate: "portfolio://cms/section/{section}",
            name: "CMS section",
            description:
              "Merged CMS content for any section: hero, about, contact, projects, blog, site, tip or quote.",
            mimeType: "application/json",
          },
          {
            uriTemplate: "portfolio://blog/{slug}",
            name: "Blog post",
            description: "A single blog post as Markdown.",
            mimeType: "text/markdown",
          },
        ],
      });

    case "resources/read": {
      const uri =
        params && typeof params === "object"
          ? (params as { uri?: unknown }).uri
          : undefined;
      if (typeof uri !== "string" || !uri) {
        return rpcError(id, -32602, "Invalid params: uri is required.");
      }
      try {
        const result = await readMcpResource(uri, token);
        return rpcResult(id, result);
      } catch (error) {
        return rpcError(
          id,
          -32602,
          error instanceof Error ? error.message : "Could not read resource"
        );
      }
    }

    case "prompts/list":
      return rpcResult(id, { prompts: token ? MCP_PROMPTS : [] });

    case "prompts/get":
      if (!token) {
        return rpcError(
          id,
          -32001,
          "Authentication required to access MCP prompts. Create a token in /cms/mcp and send it as Authorization: Bearer <token>."
        );
      }
      return handlePromptGet(id, params);

    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: headers() });
}

export async function GET() {
  return NextResponse.json(
    rpcError(
      null,
      -32000,
      "This MCP server uses Streamable HTTP POST requests. GET/SSE streaming is not offered; send JSON-RPC requests with POST."
    ),
    {
      status: 405,
      headers: headers({ Allow: "POST, OPTIONS" }),
    }
  );
}

export async function DELETE() {
  return NextResponse.json(
    rpcError(
      null,
      -32000,
      "Sessions are stateless and cannot be deleted. Revoke the token in the CMS to disconnect."
    ),
    {
      status: 405,
      headers: headers({ Allow: "POST, OPTIONS" }),
    }
  );
}

export async function POST(request: NextRequest) {
  let token: VerifiedMcpToken | null = null;
  const authorization = request.headers.get("authorization");
  if (authorization && authorization.trim()) {
    token = await verifyMcpToken(bearerToken(request));
    if (!token) {
      return NextResponse.json(
        rpcError(
          null,
          -32001,
          "Unauthorized: the supplied Bearer token is invalid or revoked. Omit the Authorization header for public read-only access, or create a token at /cms/mcp."
        ),
        {
          status: 401,
          headers: headers({
            "WWW-Authenticate":
              'Bearer realm="portfolio-mcp", error="invalid_token"',
          }),
        }
      );
    }
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      rpcError(null, -32600, "Request body is too large."),
      { status: 413, headers: headers() }
    );
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        rpcError(null, -32600, "Request body is too large."),
        { status: 413, headers: headers() }
      );
    }
    body = text ? JSON.parse(text) : null;
  } catch {
    return NextResponse.json(rpcError(null, -32700, "Parse error"), {
      status: 400,
      headers: headers(),
    });
  }

  if (body === null || typeof body !== "object") {
    return NextResponse.json(rpcError(null, -32600, "Invalid Request"), {
      status: 400,
      headers: headers(),
    });
  }

  if (Array.isArray(body)) {
    if (body.length === 0) {
      return NextResponse.json(rpcError(null, -32600, "Invalid Request"), {
        status: 400,
        headers: headers(),
      });
    }
    const responses = (
      await Promise.all(
        body.map((entry) =>
          dispatch((entry ?? {}) as JsonRpcRequest, token)
        )
      )
    ).filter((entry): entry is JsonRpcResponse => entry !== null);

    if (responses.length === 0) {
      return new NextResponse(null, { status: 202, headers: headers() });
    }
    return NextResponse.json(responses, { status: 200, headers: headers() });
  }

  try {
    const response = await dispatch(body as JsonRpcRequest, token);
    if (!response) {
      return new NextResponse(null, { status: 202, headers: headers() });
    }
    return NextResponse.json(response, { status: 200, headers: headers() });
  } catch (error) {
    console.error("MCP POST error:", error);
    return NextResponse.json(
      rpcError(null, -32603, "Internal server error"),
      { status: 500, headers: headers() }
    );
  }
}
