import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";

type BucketSummary = {
  name: string;
  objects: number;
  bytes: number;
};

const DEFAULT_LIMIT_BYTES = 1024 * 1024 * 1024; // Supabase free tier file storage

async function sumFolder(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  bucket: string,
  prefix = ""
): Promise<{ objects: number; bytes: number }> {
  let objects = 0;
  let bytes = 0;
  let offset = 0;
  const limit = 1000;

  while (true) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, {
      limit,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error(error.message);
    const entries = data ?? [];
    if (entries.length === 0) break;

    for (const entry of entries) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      const metadata = entry.metadata as
        | { size?: number; mimetype?: string }
        | null
        | undefined;
      const isFolder = !metadata || entry.id === null;
      if (isFolder) {
        const nested = await sumFolder(supabase, bucket, path);
        objects += nested.objects;
        bytes += nested.bytes;
      } else {
        objects += 1;
        bytes += Number(metadata?.size ?? 0);
      }
    }

    if (entries.length < limit) break;
    offset += limit;
  }

  return { objects, bytes };
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: buckets, error } = await supabase.storage.listBuckets();
    if (error) throw new Error(error.message);

    const summaries: BucketSummary[] = [];
    for (const bucket of buckets ?? []) {
      const total = await sumFolder(supabase, bucket.name);
      summaries.push({
        name: bucket.name,
        objects: total.objects,
        bytes: total.bytes,
      });
    }

    const usedBytes = summaries.reduce((sum, bucket) => sum + bucket.bytes, 0);
    const configuredLimit = Number(
      process.env.SUPABASE_STORAGE_LIMIT_BYTES || DEFAULT_LIMIT_BYTES
    );
    const limitBytes =
      Number.isFinite(configuredLimit) && configuredLimit > 0
        ? configuredLimit
        : DEFAULT_LIMIT_BYTES;

    return NextResponse.json({
      usedBytes,
      limitBytes,
      remainingBytes: Math.max(0, limitBytes - usedBytes),
      percentUsed: Math.min(100, (usedBytes / limitBytes) * 100),
      buckets: summaries,
    });
  } catch (error) {
    console.error("Storage usage error:", error);
    return NextResponse.json(
      { error: "Failed to read Supabase storage usage" },
      { status: 500 }
    );
  }
}
