import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getMergedSection, getSection, upsertSection } from "@/lib/db/content";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { BadRequestError, getFile, resolveJson, resolveText } from "@/lib/cms";
import { projectsContentSchema } from "@/lib/validation/content";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getMergedSection("projects");
    return NextResponse.json(content);
  } catch (error) {
    console.error("Projects GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch content" },
      { status: 500 }
    );
  }
}

function normalizeProject(value: unknown): unknown {
  if (!value || typeof value !== "object") return value;
  const project = { ...(value as Record<string, unknown>) };

  // The CMS used to call this field "technologies"; the database uses "tags".
  if (project.tags === undefined && project.technologies !== undefined) {
    project.tags = project.technologies;
  }
  delete project.technologies;

  return project;
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const existing = await getSection("projects");

    const rawProjects = resolveJson<unknown[]>(
      form,
      "projects",
      existing?.projects,
      []
    );

    const projectsData: unknown[] = Array.isArray(rawProjects)
      ? rawProjects.map(normalizeProject)
      : [];

    // Upload or remove project images attached to the form by index.
    for (let i = 0; i < projectsData.length; i++) {
      const imageFile = getFile(form, `project_image_${i}`);
      const project = (projectsData[i] ?? {}) as Record<string, unknown>;

      if (imageFile) {
        const upload = await uploadToCloudinary(
          imageFile,
          "portfolio/projects"
        );
        projectsData[i] = {
          ...project,
          image: {
            url: upload.secure_url,
            alt: String(project.title ?? ""),
            type: "image",
            filename: imageFile.name,
          },
        };
      } else if (form.get(`remove_project_image_${i}`) === "true") {
        const next = { ...project };
        delete next.image;
        projectsData[i] = next;
      }
    }

    const data = {
      title: resolveText(form, "title", existing?.title, "Projects"),
      description: resolveText(
        form,
        "description",
        existing?.description,
        "Some of my recent work"
      ),
      projects: projectsData,
    };

    const parsed = projectsContentSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const content = await upsertSection("projects", parsed.data);
    return NextResponse.json(content);
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Projects POST error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
