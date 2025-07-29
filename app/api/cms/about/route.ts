import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/mongodb";
import { AboutContent } from "@/lib/models/Content";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function GET() {
  try {
    await dbConnect();
    const content = await AboutContent.findOne().sort({ createdAt: -1 });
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
    const existingContent = await AboutContent.findOne().sort({ createdAt: -1 });
    
    const data: any = {};
    
    // Helper function to check if field should be updated
    const shouldUpdate = (value: string | null) => {
      return value !== null && value !== "SKIP_UPDATE" && value.trim() !== "";
    };

    // Only update fields that are not marked as SKIP_UPDATE
    const title = formData.get("title") as string;
    if (shouldUpdate(title)) {
      data.title = title;
    } else if (existingContent?.title) {
      data.title = existingContent.title;
    }

    const description = formData.get("description") as string;
    if (shouldUpdate(description)) {
      data.description = description;
    } else if (existingContent?.description) {
      data.description = existingContent.description;
    }

    const bio = formData.get("bio") as string;
    if (shouldUpdate(bio)) {
      data.bio = bio;
    } else if (existingContent?.bio) {
      data.bio = existingContent.bio;
    }

    const skillsStr = formData.get("skills") as string;
    if (shouldUpdate(skillsStr) && skillsStr !== "SKIP_UPDATE") {
      data.skills = JSON.parse(skillsStr || "[]");
    } else if (existingContent?.skills) {
      data.skills = existingContent.skills;
    }

    const experienceStr = formData.get("experience") as string;
    if (shouldUpdate(experienceStr) && experienceStr !== "SKIP_UPDATE") {
      data.experience = JSON.parse(experienceStr || "[]");
    } else if (existingContent?.experience) {
      data.experience = existingContent.experience;
    }

    const educationStr = formData.get("education") as string;
    if (shouldUpdate(educationStr) && educationStr !== "SKIP_UPDATE") {
      data.education = JSON.parse(educationStr || "[]");
    } else if (existingContent?.education) {
      data.education = existingContent.education;
    }

    // Handle profile image
    const profileImageFile = formData.get("profileImage") as File;
    if (profileImageFile && profileImageFile.size > 0) {
      const uploadResult: any = await uploadToCloudinary(
        profileImageFile,
        "portfolio/about"
      );
      data.profileImage = {
        url: uploadResult.secure_url,
        alt: data.title || existingContent?.title || "Profile",
        type: "image",
        filename: profileImageFile.name,
      };
    } else if (existingContent?.profileImage) {
      data.profileImage = existingContent.profileImage;
    }

    let content;
    if (existingContent) {
      // Update existing content
      content = await AboutContent.findByIdAndUpdate(
        existingContent._id,
        data,
        { new: true }
      );
    } else {
      // Create new content if none exists
      content = await AboutContent.create(data);
    }
    
    return NextResponse.json(content);
  } catch (error) {
    console.error("About API Error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
