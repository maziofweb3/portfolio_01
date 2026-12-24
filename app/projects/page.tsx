import { getPublicSection } from "@/lib/db/content";
import ProjectsClient from "./projects-client";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getPublicSection("projects");
  return <ProjectsClient content={projects} />;
}
