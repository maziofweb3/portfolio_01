import { getPublicSection } from "@/lib/db/content";
import HomeClient from "./home-client";

export const dynamic = "force-dynamic";

export default async function Home() {
  const hero = await getPublicSection("hero");
  return <HomeClient hero={hero} />;
}
