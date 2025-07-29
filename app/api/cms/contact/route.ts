import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/mongodb";
import { ContactContent } from "@/lib/models/Content";

export async function GET() {
  try {
    await dbConnect();
    const content = await ContactContent.findOne().sort({ createdAt: -1 });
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
    const existingContent = await ContactContent.findOne().sort({ createdAt: -1 });
    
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

    const email = formData.get("email") as string;
    if (shouldUpdate(email)) {
      data.email = email;
    } else if (existingContent?.email) {
      data.email = existingContent.email;
    }

    const phone = formData.get("phone") as string;
    if (shouldUpdate(phone)) {
      data.phone = phone;
    } else if (existingContent?.phone) {
      data.phone = existingContent.phone;
    }

    const location = formData.get("location") as string;
    if (shouldUpdate(location)) {
      data.location = location;
    } else if (existingContent?.location) {
      data.location = existingContent.location;
    }

    const availability = formData.get("availability") as string;
    if (shouldUpdate(availability)) {
      data.availability = availability;
    } else if (existingContent?.availability) {
      data.availability = existingContent.availability;
    }

    const socialLinksStr = formData.get("socialLinks") as string;
    if (shouldUpdate(socialLinksStr) && socialLinksStr !== "SKIP_UPDATE") {
      data.socialLinks = JSON.parse(socialLinksStr || "[]");
    } else if (existingContent?.socialLinks) {
      data.socialLinks = existingContent.socialLinks;
    }

    let content;
    if (existingContent) {
      // Update existing content
      content = await ContactContent.findByIdAndUpdate(
        existingContent._id,
        data,
        { new: true }
      );
    } else {
      // Create new content if none exists
      content = await ContactContent.create(data);
    }
    
    return NextResponse.json(content);
  } catch (error) {
    console.error("Contact API Error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
