import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { listMcpAudit } from "@/lib/mcp/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const limit = Number(request.nextUrl.searchParams.get("limit") || "50");
    const result = await listMcpAudit(Number.isFinite(limit) ? limit : 50);
    return NextResponse.json(result);
  } catch (error) {
    console.error("MCP audit GET error:", error);
    return NextResponse.json(
      { error: "Failed to load MCP audit log" },
      { status: 500 }
    );
  }
}
