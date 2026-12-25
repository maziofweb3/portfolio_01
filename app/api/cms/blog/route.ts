import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getMergedSection, getSection, upsertSection } from "@/lib/db/content";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { BadRequestError, getFile, resolveEditableText, resolveJson } from "@/lib/cms";
import { blogContentSchema } from "@/lib/validation/content";

export const runtime = "nodejs";

function normalizeSlug(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getMergedSection("blog");
    return NextResponse.json(content);
  } catch (error) {
    console.error("Blog GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch content" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const existing = await getSection("blog");

    const rawPosts = resolveJson<unknown[]>(
      form,
      "posts",
      existing?.posts,
      []
    );
    if (!Array.isArray(rawPosts)) {
      throw new BadRequestError('Field "posts" must be an array');
    }

    const postsData: Record<string, unknown>[] = [];
    for (let i = 0; i < rawPosts.length; i++) {
      const raw = rawPosts[i];
      if (!raw || typeof raw !== "object") {
        throw new BadRequestError(`Post ${i + 1} is invalid`);
      }
      const post: Record<string, unknown> = {
        ...(raw as Record<string, unknown>),
      };

      post.slug = normalizeSlug(post.slug);
      const coverFile = getFile(form, `post_image_${i}`);
      if (coverFile) {
        const upload = await uploadToCloudinary(
          coverFile,
          "portfolio/blog"
        );
        post.coverImage = {
          url: upload.secure_url,
          alt: String(post.title ?? "Blog cover"),
          type: "image",
          filename: coverFile.name,
        };
      } else if (form.get(`remove_cover_image_${i}`) === "true") {
        delete post.coverImage;
      }

      postsData.push(post);
    }

    const slugs = postsData.map((post) => post.slug);
    const duplicate = slugs.find(
      (slug, index) => slug && slugs.indexOf(slug) !== index
    );
    if (duplicate) {
      throw new BadRequestError(`Duplicate blog slug: "${duplicate}"`);
    }

    const trashData = resolveJson<unknown[]>(
      form,
      "trash",
      existing?.trash,
      []
    );
    if (!Array.isArray(trashData)) {
      throw new BadRequestError('Field "trash" must be an array');
    }

    const data = {
      title: resolveEditableText(form, "title", existing?.title, "Blog"),
      description: resolveEditableText(
        form,
        "description",
        existing?.description,
        "Thoughts and notes on Web3 and software engineering."
      ),
      posts: postsData,
      trash: trashData,
    };

    const parsed = blogContentSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const content = await upsertSection("blog", parsed.data);
    return NextResponse.json(content);
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Blog POST error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
