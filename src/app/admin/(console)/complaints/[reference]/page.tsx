import type { Metadata } from "next";
import ComplaintDetail from "@/features/feedback/components/ComplaintDetail";

export const metadata: Metadata = { title: "Complaint | Mutiara Line staff" };

export default async function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return <ComplaintDetail reference={decodeURIComponent(reference)} mode="staff" />;
}
