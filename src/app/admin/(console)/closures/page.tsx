import type { Metadata } from "next";
import ClosureManagement from "@/features/admin/components/ClosureManagement";
import PermissionGuard from "@/features/console/components/PermissionGuard";

export const metadata: Metadata = {
  title: "Closure Management | Mutiara Line",
};

export default function Page() {
  return (
    <PermissionGuard permission="closures">
      <ClosureManagement />
    </PermissionGuard>
  );
}