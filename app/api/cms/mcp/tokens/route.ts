import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import {
  ALL_MCP_SCOPES,
  isMcpScope,
  type McpScope,
} from "@/lib/mcp/catalog";
import {
  McpStoreNotConfiguredError,
  createMcpToken,
  revokeMcpToken,
} from "@/lib/mcp/tokens";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      scopes?: unknown;
    } | null;
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json(
        { error: "Token name is required" },
        { status: 400 }
      );
    }
    if (name.length > 80) {
      return NextResponse.json(
        { error: "Token name must be 80 characters or fewer" },
        { status: 400 }
      );
    }

    const requestedScopes = Array.isArray(body.scopes)
      ? body.scopes.filter(
          (scope): scope is McpScope =>
            typeof scope === "string" && isMcpScope(scope)
        )
      : [];
    const scopes = Array.from(new Set(requestedScopes));
    if (scopes.length === 0) {
      return NextResponse.json(
        {
          error: `Pick at least one scope from: ${ALL_MCP_SCOPES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const created = await createMcpToken({
      name,
      scopes,
      createdBy: session.user.email || null,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof McpStoreNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("MCP token create error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create MCP token",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Token id is required" }, { status: 400 });
  }

  try {
    const record = await revokeMcpToken(id);
    return NextResponse.json({ record });
  } catch (error) {
    if (error instanceof McpStoreNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("MCP token revoke error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to revoke MCP token",
      },
      { status: 500 }
    );
  }
}
