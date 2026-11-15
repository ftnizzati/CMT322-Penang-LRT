import PermissionGuard from "@/features/console/components/PermissionGuard";
import ClosureCreate from "@/features/admin/components/ClosureCreate";

export default function Page() {
  return (
    <PermissionGuard permission="closures">
      <ClosureCreate />
    </PermissionGuard>
  );
}