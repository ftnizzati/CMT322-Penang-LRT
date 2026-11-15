import type { Metadata } from "next";
import RequireAuth from "@/features/auth/components/RequireAuth";
import NewDiscussion from "@/features/forum/components/NewDiscussion";

export const metadata: Metadata = { title: "Start a discussion | Mutiara Line" };

export default function Page() {
  return (
    <RequireAuth>
      <NewDiscussion />
    </RequireAuth>
  );
}
