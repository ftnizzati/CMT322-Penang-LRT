import PermissionGuard from "@/features/console/components/PermissionGuard";

export default function ClosuresLayout({ children }: { children: React.ReactNode }) {
  return <PermissionGuard permission="closures">{children}</PermissionGuard>;
}
