import { getPublicSection } from "@/lib/db/content";
import TipMeWrapper from "./tip-me-wrapper";

export const dynamic = "force-dynamic";

export default async function TipMePage() {
  const tip = await getPublicSection("tip");
  return <TipMeWrapper tip={tip} />;
}
