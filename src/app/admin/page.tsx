import AdminDashboard from "@/features/admin/components/AdminDashboard";
import AdminGuard from "@/features/admin/components/AdminGuard";

export default function Page() {

  return (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  );

}