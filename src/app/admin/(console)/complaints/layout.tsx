import PermissionGuard from "@/features/console/components/PermissionGuard";

export default function ComplaintsLayout({ children }: { children: React.ReactNode }) {
  return <PermissionGuard permission="complaints">{children}</PermissionGuard>;
}
