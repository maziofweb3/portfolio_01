import { getPublicSection } from "@/lib/db/content";
import AboutClient from "./about-client";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const about = await getPublicSection("about");
  return <AboutClient about={about} />;
}
