import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getMergedSection, getSection, upsertSection } from "@/lib/db/content";
import { BadRequestError, resolveJson, resolveText } from "@/lib/cms";
import { contactContentSchema } from "@/lib/validation/content";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getMergedSection("contact");
    return NextResponse.json(content);
  } catch (error) {
    console.error("Contact GET error:", error);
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
    const existing = await getSection("contact");

    const data = {
      title: resolveText(form, "title", existing?.title, "Get In Touch"),
      description: resolveText(
        form,
        "description",
        existing?.description,
        "Have a question or want to work together?"
      ),
      email: resolveText(form, "email", existing?.email, ""),
      phone: resolveText(form, "phone", existing?.phone, ""),
      location: resolveText(form, "location", existing?.location, ""),
      availability: resolveText(
        form,
        "availability",
        existing?.availability,
        ""
      ),
      socialLinks: resolveJson(
        form,
        "socialLinks",
        existing?.socialLinks,
        []
      ),
    };

    const parsed = contactContentSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const content = await upsertSection("contact", parsed.data);
    return NextResponse.json(content);
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Contact POST error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
