import { redirect } from "next/navigation";
import AdminShell from "@/features/admin/components/AdminShell";
import AdminGuard from "@/features/admin/components/AdminGuard";
import { getSessionUser } from "@/lib/server/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Checked on the server, so editing browser data cannot open the admin pages.
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin" && user.role !== "staff") redirect("/");

  return (
    <AdminGuard>
      <AdminShell>{children}</AdminShell>
    </AdminGuard>
  );
}
