import type { Metadata } from "next";
import { connection } from "next/server";
import ContactDirectory from "@/features/faq/components/ContactDirectory";
import EmergencySafety from "@/features/faq/components/EmergencySafety";
import FaqBrowser from "@/features/faq/components/FaqBrowser";
import { getFaqContent } from "@/features/faq/server";

export const metadata: Metadata = { title: "FAQ and contacts | Mutiara Line" };

export default async function Page() {
  // Read the database on every visit, so changes show up straight away.
  await connection();
  const content = await getFaqContent();

  return (
    <FaqBrowser faqs={content.faqs}>
      <ContactDirectory entries={content.directory} />
      <EmergencySafety numbers={content.emergency} />
    </FaqBrowser>
  );
}
