import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getMergedSection, getSection, upsertSection } from "@/lib/db/content";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { BadRequestError, getFile, resolveJson, resolveText } from "@/lib/cms";
import { aboutContentSchema } from "@/lib/validation/content";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getMergedSection("about");
    return NextResponse.json(content);
  } catch (error) {
    console.error("About GET error:", error);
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
    const existing = await getSection("about");

    const data: Record<string, unknown> = {
      title: resolveText(form, "title", existing?.title, "About Me"),
      description: resolveText(
        form,
        "description",
        existing?.description,
        "Get to know me better"
      ),
      bio: resolveText(form, "bio", existing?.bio, ""),
      skills: resolveJson(form, "skills", existing?.skills, []),
      experience: resolveJson(form, "experience", existing?.experience, []),
      education: resolveJson(form, "education", existing?.education, []),
    };

    const profileImageFile = getFile(form, "profileImage");
    if (profileImageFile) {
      const upload = await uploadToCloudinary(
        profileImageFile,
        "portfolio/about"
      );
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

    const parsed = aboutContentSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const content = await upsertSection("about", parsed.data);
    return NextResponse.json(content);
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("About POST error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
