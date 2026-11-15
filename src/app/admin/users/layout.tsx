import AdminOnly from "@/features/admin/components/AdminOnly";


export default function UsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <AdminOnly>
      {children}
    </AdminOnly>
  );
}