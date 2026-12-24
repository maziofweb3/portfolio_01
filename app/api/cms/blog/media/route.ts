import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const value = form.get("file");

    if (!(value instanceof File) || value.size === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (!value.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image uploads are supported" },
        { status: 400 }
      );
    }
    if (value.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image is too large (10 MB max)" },
        { status: 400 }
      );
    }

    const upload = await uploadToCloudinary(value, "portfolio/blog");
    const alt = value.name
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .trim();

    return NextResponse.json({
      url: upload.secure_url,
      alt,
      filename: value.name,
      type: "image",
    });
  } catch (error) {
    console.error("Blog media upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}
