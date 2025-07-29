import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/mongodb";
import { HeroContent } from "@/lib/models/Content";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function GET() {
  try {
    await dbConnect();
    const content = await HeroContent.findOne().sort({ createdAt: -1 });
    return NextResponse.json(content || {});
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch content" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const formData = await request.formData();

    // Get existing content
    const existingContent = await HeroContent.findOne().sort({ createdAt: -1 });
    
    const data: any = {};
    
    // Helper function to check if field should be updated
    const shouldUpdate = (value: string | null) => {
      return value !== null && value !== "SKIP_UPDATE" && value !== "" && value.trim() !== "";
    };

    // Only update fields that are not marked as SKIP_UPDATE
    const title = formData.get("title") as string;
    if (shouldUpdate(title)) {
      data.title = title;
    } else if (existingContent?.title) {
      data.title = existingContent.title;
    } else {
      // Provide default value if no existing content and field is skipped
      data.title = "Portfolio";
    }

    const subtitle = formData.get("subtitle") as string;
    if (shouldUpdate(subtitle)) {
      data.subtitle = subtitle;
    } else if (existingContent?.subtitle) {
      data.subtitle = existingContent.subtitle;
    } else {
      data.subtitle = "Welcome to my portfolio";
    }

    const description = formData.get("description") as string;
    if (shouldUpdate(description)) {
      data.description = description;
    } else if (existingContent?.description) {
      data.description = existingContent.description;
    } else {
      data.description = "I am a passionate developer creating amazing digital experiences.";
    }

    const ctaText = formData.get("ctaText") as string;
    if (shouldUpdate(ctaText)) {
      data.ctaText = ctaText;
    } else if (existingContent?.ctaText) {
      data.ctaText = existingContent.ctaText;
    } else {
      data.ctaText = "Get Started";
    }

    const ctaLink = formData.get("ctaLink") as string;
    if (shouldUpdate(ctaLink)) {
      data.ctaLink = ctaLink;
    } else if (existingContent?.ctaLink) {
      data.ctaLink = existingContent.ctaLink;
    } else {
      data.ctaLink = "#contact";
    }

    const typeAnimationSequenceStr = formData.get("typeAnimationSequence") as string;
    if (shouldUpdate(typeAnimationSequenceStr)) {
      try {
        data.typeAnimationSequence = JSON.parse(typeAnimationSequenceStr);
      } catch {
        data.typeAnimationSequence = existingContent?.typeAnimationSequence || ["Developer", "Designer", "Creator"];
      }
    } else if (existingContent?.typeAnimationSequence) {
      data.typeAnimationSequence = existingContent.typeAnimationSequence;
    } else {
      data.typeAnimationSequence = ["Developer", "Designer", "Creator"];
    }

    // Handle profile image
    const profileImageFile = formData.get("profileImage") as File;
    if (profileImageFile && profileImageFile.size > 0) {
      const uploadResult: any = await uploadToCloudinary(
        profileImageFile,
        "portfolio/hero"
      );
      data.profileImage = {
        url: uploadResult.secure_url,
        alt: data.title || "Profile",
        type: "image",
        filename: profileImageFile.name,
      };
    } else if (existingContent?.profileImage) {
      data.profileImage = existingContent.profileImage;
    }

    // Ensure all required fields are present before saving
    if (!data.title) data.title = "Portfolio";
    if (!data.subtitle) data.subtitle = "Welcome to my portfolio";
    if (!data.description) data.description = "I am a passionate developer creating amazing digital experiences.";
    if (!data.ctaText) data.ctaText = "Get Started";
    if (!data.ctaLink) data.ctaLink = "#contact";
    if (!data.typeAnimationSequence) data.typeAnimationSequence = ["Developer", "Designer", "Creator"];

    let content;
    if (existingContent) {
      // Update existing content
      content = await HeroContent.findByIdAndUpdate(
        existingContent._id,
        data,
        { new: true, runValidators: true }
      );
    } else {
      // Create new content if none exists
      content = await HeroContent.create(data);
    }
    
    return NextResponse.json(content);
  } catch (error) {
    console.error("Hero API Error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
