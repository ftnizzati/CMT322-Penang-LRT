import type { Metadata } from "next";
import RequireAuth from "@/features/auth/components/RequireAuth";
import ProfileView from "@/features/profile/components/ProfileView";

export const metadata: Metadata = { title: "My profile | Mutiara Line" };

export default function Page() {
  return (
    <RequireAuth>
      <ProfileView />
    </RequireAuth>
  );
}