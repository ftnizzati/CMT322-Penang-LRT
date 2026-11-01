import type { Metadata } from "next";
import RequireAuth from "@/features/auth/components/RequireAuth";
import MyComplaints from "@/features/feedback/components/MyComplaints";

export const metadata: Metadata = { title: "My complaints | Mutiara Line" };

export default function Page() {
  return (
    <RequireAuth>
      <MyComplaints />
    </RequireAuth>
  );
}
