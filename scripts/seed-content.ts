import * as dotenv from "dotenv";
import * as path from "path";
import { createClient } from "@supabase/supabase-js";

import {
  defaultContent,
  defaultBlogContent,
} from "../lib/content-defaults";
import { CONTENT_SECTIONS } from "../lib/validation/content";

dotenv.config({ path: path.join(process.cwd(), ".env") });

async function seedContent() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env file"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: rows, error } = await supabase
      .from("content_sections")
      .select("section, content");

    if (error) throw new Error(error.message);

    const existing = new Map(
      (rows ?? []).map((row) => [row.section, row.content])
    );

    for (const section of CONTENT_SECTIONS) {
      const current = existing.get(section);

      if (!current) {
        const { error: insertError } = await supabase
          .from("content_sections")
          .upsert({
            section,
            content: defaultContent[section],
          }, { onConflict: "section" });
        if (insertError) throw new Error(insertError.message);
        console.log(`Seeded missing section: ${section}`);
        continue;
      }

      // Make sure the detailed blog articles exist even if an older blog row
      // was already saved from the CMS. Existing custom posts are preserved.
      if (section === "blog" && Array.isArray(current.posts)) {
        const existingSlugs = new Set(
          current.posts
            .map((post: { slug?: string }) => post?.slug)
            .filter(Boolean)
        );
        const missingPosts = defaultBlogContent.posts.filter(
          (post) => !existingSlugs.has(post.slug)
        );

        if (missingPosts.length > 0) {
          const merged = {
            title: current.title || defaultBlogContent.title,
            description:
              current.description || defaultBlogContent.description,
            posts: [...current.posts, ...missingPosts],
          };
          const { error: updateError } = await supabase
            .from("content_sections")
            .upsert({ section: "blog", content: merged }, { onConflict: "section" });
          if (updateError) throw new Error(updateError.message);
          console.log(
            `Added ${missingPosts.length} default article(s) to existing blog section`
          );
        }
      }
    }

    console.log("Content seed complete");
  } catch (error) {
    console.error("Error seeding content:", error);
    process.exitCode = 1;
  }
}

seedContent();
