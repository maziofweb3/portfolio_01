import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/mongodb";
import { ProjectsContent } from "@/lib/models/Content";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function GET() {
  try {
    await dbConnect();
    const content = await ProjectsContent.findOne().sort({ createdAt: -1 });
    return NextResponse.json(content || { projects: [] });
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
    const existingContent = await ProjectsContent.findOne().sort({ createdAt: -1 });
    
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

    const projectsStr = formData.get("projects") as string;
    if (shouldUpdate(projectsStr) && projectsStr !== "SKIP_UPDATE") {
      const projectsData = JSON.parse(projectsStr || "[]");
      
      // Handle image uploads for projects
      for (let i = 0; i < projectsData.length; i++) {
        const imageFile = formData.get(`project_image_${i}`) as File;
        if (imageFile && imageFile.size > 0) {
          const uploadResult: any = await uploadToCloudinary(
            imageFile,
            "portfolio/projects"
          );
          projectsData[i].image = {
            url: uploadResult.secure_url,
            alt: projectsData[i].title,
            type: "image",
            filename: imageFile.name,
          };
        }
      }
      
      data.projects = projectsData;
    } else if (existingContent?.projects) {
      data.projects = existingContent.projects;
    }

    let content;
    if (existingContent) {
      // Update existing content
      content = await ProjectsContent.findByIdAndUpdate(
        existingContent._id,
        data,
        { new: true }
      );
    } else {
      // Create new content if none exists
      content = await ProjectsContent.create(data);
    }
    
    return NextResponse.json(content);
  } catch (error) {
    console.error("Projects API Error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
