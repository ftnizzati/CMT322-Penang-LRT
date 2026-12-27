import PermissionGuard from "@/features/console/components/PermissionGuard";

export default function AnnouncementsLayout({ children }: { children: React.ReactNode }) {
  return <PermissionGuard permission="announcements">{children}</PermissionGuard>;
}
