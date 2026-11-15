import AdminShell from "@/features/admin/components/AdminShell";
import AdminGuard from "@/features/admin/components/AdminGuard";

export default function AdminLayout({
 children
}:{
 children:React.ReactNode
}) {
 return (
   <AdminGuard>
      <AdminShell>
        {children}
      </AdminShell>
   </AdminGuard>
 );
}