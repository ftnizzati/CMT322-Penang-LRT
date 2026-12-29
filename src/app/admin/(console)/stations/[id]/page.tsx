import PermissionGuard from "@/features/console/components/PermissionGuard";
import StationDetail from "@/features/admin/components/StationDetail";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <PermissionGuard permission="stations">
      <StationDetail id={id} />
    </PermissionGuard>
  );
}
