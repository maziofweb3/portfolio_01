import * as dotenv from "dotenv";
import * as path from "path";
import { createClient } from "@supabase/supabase-js";

import {
  defaultContent,
  defaultBlogContent,
  defaultHeroContent,
  defaultSiteContent,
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
      (rows ?? []).map((row) => [row.section, row.content ?? {}])
    );

    for (const section of CONTENT_SECTIONS) {
      const current = existing.get(section);

      if (!current) {
        const { error: insertError } = await supabase
          .from("content_sections")
          .upsert(
            {
              section,
              content: defaultContent[section],
            },
            { onConflict: "section" }
          );
        if (insertError) throw new Error(insertError.message);
        console.log(`Seeded missing section: ${section}`);
        continue;
      }

      let next = current as Record<string, unknown>;
      let changed = false;

      if (section === "blog" && Array.isArray(next.posts)) {
        const existingPosts = next.posts as Array<Record<string, unknown>>;
        const bySlug = new Map(
          existingPosts
            .filter((post) => typeof post?.slug === "string")
            .map((post) => [String(post.slug), post])
        );

        // Keep the built-in articles in their intended public order
        // (Welcome, How-this-portfolio-works, then the other tutorials),
        // without overwriting edits to existing posts. Custom posts such as
        // drafts stay after them in their existing order.
        const orderedPosts: Array<Record<string, unknown>> = [];
        const usedSlugs = new Set<string>();
        for (const defaultPost of defaultBlogContent.posts) {
          const existingPost = bySlug.get(defaultPost.slug);
          orderedPosts.push(existingPost ?? (defaultPost as unknown as Record<string, unknown>));
          usedSlugs.add(defaultPost.slug);
        }
        for (const post of existingPosts) {
          const slug = typeof post?.slug === "string" ? post.slug : "";
          if (!slug || !usedSlugs.has(slug)) {
            orderedPosts.push(post);
            if (slug) usedSlugs.add(slug);
          }
        }

        const nextBlog = {
          ...next,
          title: next.title || defaultBlogContent.title,
          description: next.description || defaultBlogContent.description,
          posts: orderedPosts,
          trash: Array.isArray(next.trash) ? next.trash : [],
        };

        if (JSON.stringify(nextBlog) !== JSON.stringify(next)) {
          next = nextBlog;
          changed = true;
          console.log(
            `Updated blog section: ${orderedPosts.length} post(s), Ordering and missing articles ensured`
          );
        }
      }

      if (section === "hero") {
        const nextHero: Record<string, unknown> = { ...next };

        // Older hero content embedded the typewriter words inside `subtitle`
        // while also keeping `subtitleSuffix`, producing duplicated text.
        if (
          typeof nextHero.subtitle === "string" &&
          /fullstack/i.test(nextHero.subtitle) &&
          /w3b|developer/i.test(nextHero.subtitle)
        ) {
          nextHero.subtitle = "FullStack";
        }
        if (!nextHero.subtitleSuffix) {
          nextHero.subtitleSuffix = "Developer";
        }
        if (!Array.isArray(nextHero.ctas) || nextHero.ctas.length === 0) {
          const derived = [
            ...(nextHero.ctaText
              ? [
                  {
                    text: String(nextHero.ctaText),
                    link: String(nextHero.ctaLink || "/projects"),
                    variant: "primary",
                  },
                ]
              : []),
            ...(nextHero.secondaryCtaText
              ? [
                  {
                    text: String(nextHero.secondaryCtaText),
                    link: String(nextHero.secondaryCtaLink || "/about"),
                    variant: "secondary",
                  },
                ]
              : []),
          ];
          nextHero.ctas =
            derived.length > 0 ? derived : defaultHeroContent.ctas;
        }
        if (JSON.stringify(nextHero) !== JSON.stringify(next)) {
          next = nextHero;
          changed = true;
          console.log("Updated hero section: subtitle and CTA list normalised");
        }
      }

      if (section === "contact") {
        const links = Array.isArray(next.socialLinks)
          ? (next.socialLinks as Array<Record<string, unknown>>)
          : [];
        let hasGithub = false;
        const migratedLinks = links.map((link) => {
          const platform = String(link.platform || "");
          const url = String(link.url || "");
          if (/github/i.test(platform) || /github\.com/i.test(url)) {
            hasGithub = true;
            return { ...link, url: "https://github.com/maziofweb3" };
          }
          return link;
        });
        if (!hasGithub) {
          migratedLinks.unshift({
            platform: "GitHub",
            url: "https://github.com/maziofweb3",
          });
        }
        if (JSON.stringify(migratedLinks) !== JSON.stringify(links)) {
          next = { ...next, socialLinks: migratedLinks };
          changed = true;
          console.log("Updated contact social links: GitHub profile");
        }
      }

      if (section === "site") {
        const nextSite: Record<string, unknown> = { ...next };
        const navItems = Array.isArray(nextSite.navItems)
          ? (nextSite.navItems as Array<Record<string, unknown>>)
          : [...defaultSiteContent.navItems];

        if (
          !navItems.some(
            (item) =>
              String(item.path || "").replace(/\/+$/, "") === "/quote" ||
              /^quote$/i.test(String(item.name || ""))
          )
        ) {
          const contactIndex = navItems.findIndex(
            (item) => String(item.path || "") === "/contact"
          );
          const quoteItem = { name: "Quote", path: "/quote" };
          if (contactIndex >= 0) {
            navItems.splice(contactIndex, 0, quoteItem);
          } else {
            navItems.push(quoteItem);
          }
        }
        nextSite.navItems = navItems;

        if (
          !nextSite.footerSourceUrl ||
          /soomtochukwu/i.test(String(nextSite.footerSourceUrl))
        ) {
          nextSite.footerSourceUrl = defaultSiteContent.footerSourceUrl;
        }
        if (!nextSite.backgroundImage) {
          nextSite.backgroundImage = defaultSiteContent.backgroundImage;
        }
        if (JSON.stringify(nextSite) !== JSON.stringify(next)) {
          next = nextSite;
          changed = true;
          console.log("Updated site section: quote nav, source URL, background");
        }
      }

      if (changed) {
        const { error: updateError } = await supabase
          .from("content_sections")
          .upsert(
            { section, content: next },
            { onConflict: "section" }
          );
        if (updateError) throw new Error(updateError.message);
      }
    }

    console.log("Content seed complete");
  } catch (error) {
    console.error("Error seeding content:", error);
    process.exitCode = 1;
  }
}

seedContent();
