import PermissionGuard from "@/features/console/components/PermissionGuard";
import ClosureDetail from "@/features/admin/components/ClosureDetail";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <PermissionGuard permission="closures">
      <ClosureDetail id={id} />
    </PermissionGuard>
  );
}