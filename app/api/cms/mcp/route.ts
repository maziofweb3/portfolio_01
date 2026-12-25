import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import {
  MCP_ENDPOINT_PATH,
  MCP_PROMPTS,
  MCP_SCOPES,
  MCP_TOOLS,
} from "@/lib/mcp/catalog";
import {
  listMcpAudit,
  listMcpTokens,
} from "@/lib/mcp/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [tokenResult, auditResult] = await Promise.all([
      listMcpTokens(),
      listMcpAudit(50),
    ]);

    return NextResponse.json({
      configured: tokenResult.configured && auditResult.configured,
      envTokenConfigured: tokenResult.envTokenConfigured,
      endpoint: MCP_ENDPOINT_PATH,
      tokens: tokenResult.tokens,
      audit: auditResult.entries,
      scopes: MCP_SCOPES,
      tools: MCP_TOOLS.map((tool) => ({
        name: tool.name,
        title: tool.title,
        description: tool.description,
        category: tool.category,
        requiredScopes: tool.requiredScopes,
      })),
      prompts: MCP_PROMPTS,
    });
  } catch (error) {
    console.error("MCP CMS GET error:", error);
    return NextResponse.json(
      { error: "Failed to load MCP settings" },
      { status: 500 }
    );
  }
}
