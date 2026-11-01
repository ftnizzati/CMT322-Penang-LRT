import type { Metadata } from "next";
import ContactDirectory from "@/features/faq/components/ContactDirectory";
import EmergencySafety from "@/features/faq/components/EmergencySafety";
import FaqBrowser from "@/features/faq/components/FaqBrowser";

export const metadata: Metadata = { title: "FAQ and contacts | Mutiara Line" };

export default function Page() {
  return (
    <FaqBrowser>
      <ContactDirectory />
      <EmergencySafety />
    </FaqBrowser>
  );
}
