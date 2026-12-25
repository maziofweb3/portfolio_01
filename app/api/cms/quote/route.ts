import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getMergedSection, getSection, upsertSection } from "@/lib/db/content";
import { BadRequestError, resolveEditableText, resolveJson } from "@/lib/cms";
import { quoteContentSchema } from "@/lib/validation/content";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getMergedSection("quote");
    return NextResponse.json(content);
  } catch (error) {
    console.error("Quote GET error:", error);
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
    const existing = await getSection("quote");

    const data = {
      title: resolveEditableText(
        form,
        "title",
        existing?.title,
        "Build Your Estimate"
      ),
      eyebrow: resolveEditableText(form, "eyebrow", existing?.eyebrow, "[QUOTE]"),
      description: resolveEditableText(
        form,
        "description",
        existing?.description,
        ""
      ),
      disclaimer: resolveEditableText(
        form,
        "disclaimer",
        existing?.disclaimer,
        ""
      ),
      currency: resolveEditableText(form, "currency", existing?.currency, "USD"),
      ctaText: resolveEditableText(
        form,
        "ctaText",
        existing?.ctaText,
        "Send this estimate"
      ),
      ctaNote: resolveEditableText(form, "ctaNote", existing?.ctaNote, ""),
      services: resolveJson(form, "services", existing?.services, []),
      seoTitle: resolveEditableText(
        form,
        "seoTitle",
        existing?.seoTitle,
        ""
      ),
      seoDescription: resolveEditableText(
        form,
        "seoDescription",
        existing?.seoDescription,
        ""
      ),
      seoKeywords: resolveJson(
        form,
        "seoKeywords",
        existing?.seoKeywords,
        []
      ),
      highlights: resolveJson(
        form,
        "highlights",
        existing?.highlights,
        []
      ),
      faqs: resolveJson(form, "faqs", existing?.faqs, []),
    };

    const parsed = quoteContentSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const content = await upsertSection("quote", parsed.data);
    return NextResponse.json(content);
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Quote POST error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
