import type { Metadata } from "next";
import RequireAuth from "@/features/auth/components/RequireAuth";
import ComplaintDetail from "@/features/feedback/components/ComplaintDetail";

export const metadata: Metadata = { title: "Complaint status | Mutiara Line" };

export default async function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return (
    <RequireAuth>
      <ComplaintDetail reference={decodeURIComponent(reference)} />
    </RequireAuth>
  );
}
