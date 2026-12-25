import PermissionGuard from "@/features/console/components/PermissionGuard";

export default function ForumLayout({ children }: { children: React.ReactNode }) {
  return <PermissionGuard permission="forum">{children}</PermissionGuard>;
}
