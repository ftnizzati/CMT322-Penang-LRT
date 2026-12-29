import PermissionGuard from "@/features/console/components/PermissionGuard";
import StationCreate from "@/features/admin/components/StationCreate";

export default function Page() {
  return (
    <PermissionGuard permission="stations">
      <StationCreate />
    </PermissionGuard>
  );
}
