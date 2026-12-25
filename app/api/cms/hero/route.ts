import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getMergedSection, getSection, upsertSection } from "@/lib/db/content";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { BadRequestError, getFile, resolveJson, resolveText } from "@/lib/cms";
import { heroContentSchema } from "@/lib/validation/content";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getMergedSection("hero");
    return NextResponse.json(content);
  } catch (error) {
    console.error("Hero GET error:", error);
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
    const existing = await getSection("hero");

    const data: Record<string, unknown> = {
      title: resolveText(form, "title", existing?.title, "Portfolio"),
      subtitle: resolveText(
        form,
        "subtitle",
        existing?.subtitle,
        "FullStack"
      ),
      subtitleSuffix: resolveText(
        form,
        "subtitleSuffix",
        existing?.subtitleSuffix,
        "Developer"
      ),
      description: resolveText(
        form,
        "description",
        existing?.description,
        "I am a passionate developer creating amazing digital experiences."
      ),
      ctaText: resolveText(form, "ctaText", existing?.ctaText, "Get Started"),
      ctaLink: resolveText(form, "ctaLink", existing?.ctaLink, "/projects"),
      ctas: resolveJson(
        form,
        "ctas",
        existing?.ctas,
        existing
          ? [
              {
                text: existing.ctaText || "Get Started",
                link: existing.ctaLink || "/projects",
                variant: "primary",
              },
              ...(existing.secondaryCtaText
                ? [
                    {
                      text: existing.secondaryCtaText,
                      link: existing.secondaryCtaLink || "/about",
                      variant: "secondary",
                    },
                  ]
                : []),
            ]
          : [
              { text: "Get Started", link: "/projects", variant: "primary" },
              { text: "About Me", link: "/about", variant: "secondary" },
            ]
      ),
      secondaryCtaText: resolveText(
        form,
        "secondaryCtaText",
        existing?.secondaryCtaText,
        "About Me"
      ),
      secondaryCtaLink: resolveText(
        form,
        "secondaryCtaLink",
        existing?.secondaryCtaLink,
        "/about"
      ),
      typeAnimationSequence: resolveJson(
        form,
        "typeAnimationSequence",
        existing?.typeAnimationSequence,
        ["Developer", "Designer", "Creator"]
      ),
      techStackTitle: resolveText(
        form,
        "techStackTitle",
        existing?.techStackTitle,
        "[My Tech Stack]"
      ),
      techStackDescription: resolveText(
        form,
        "techStackDescription",
        existing?.techStackDescription,
        "> ...what I'm good at"
      ),
      techStack: resolveJson(
        form,
        "techStack",
        existing?.techStack,
        []
      ),
    };

    const profileImageFile = getFile(form, "profileImage");
    if (profileImageFile) {
      const upload = await uploadToCloudinary(profileImageFile, "portfolio/hero");
      data.profileImage = {
        url: upload.secure_url,
        alt: String(data.title || "Profile"),
        type: "image",
        filename: profileImageFile.name,
      };
    } else if (form.get("remove_profile_image") === "true") {
      delete data.profileImage;
    } else if (existing?.profileImage) {
      data.profileImage = existing.profileImage;
    }

    const parsed = heroContentSchema.safeParse({
      ...data,
      profileImage: data.profileImage ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const content = await upsertSection("hero", parsed.data);
    return NextResponse.json(content);
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Hero POST error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
