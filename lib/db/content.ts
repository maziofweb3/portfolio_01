import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/server";
import {
  defaultContent,
  mergeSectionContent,
} from "@/lib/content-defaults";
import type {
  ContentSection,
  SectionContentMap,
} from "@/lib/validation/content";

export async function getSection(
  section: ContentSection
): Promise<Record<string, unknown> | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("content_sections")
    .select("content")
    .eq("section", section)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to read "${section}" content: ${error.message}`);
  }

  return (data?.content as Record<string, unknown> | null) ?? null;
}

export async function getMergedSection<K extends ContentSection>(
  section: K
): Promise<SectionContentMap[K]> {
  const stored = await getSection(section);
  return mergeSectionContent(section, stored);
}

/** Public pages should still render defaults if the database is unreachable. */
export async function getPublicSection<K extends ContentSection>(
  section: K
): Promise<SectionContentMap[K]> {
  try {
    return await getMergedSection(section);
  } catch (error) {
    console.error(`Failed to load "${section}" content, using defaults:`, error);
    return defaultContent[section];
  }
}

export async function getSectionTimestamps(): Promise<
  Partial<Record<ContentSection, string>>
> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("content_sections")
      .select("section, updated_at");

    if (error) {
      throw new Error(`Failed to read section timestamps: ${error.message}`);
    }

    const timestamps: Partial<Record<ContentSection, string>> = {};
    for (const row of data ?? []) {
      if (row.section && row.updated_at) {
        timestamps[row.section as ContentSection] = row.updated_at as string;
      }
    }
    return timestamps;
  } catch (error) {
    console.error("Failed to load section timestamps:", error);
    return {};
  }
}

export async function upsertSection(
  section: ContentSection,
  content: unknown
): Promise<Record<string, unknown>> {
  const { data, error } = await getSupabaseAdmin()
    .from("content_sections")
    .upsert({ section, content }, { onConflict: "section" })
    .select("content")
    .single();

  if (error) {
    throw new Error(`Failed to save "${section}" content: ${error.message}`);
  }

  return data.content as Record<string, unknown>;
}
