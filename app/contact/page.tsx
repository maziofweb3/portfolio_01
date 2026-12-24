import { getPublicSection } from "@/lib/db/content";
import ContactClient from "./contact-client";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const contact = await getPublicSection("contact");
  return <ContactClient contact={contact} />;
}
