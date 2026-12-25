import PermissionGuard from "@/features/console/components/PermissionGuard";

export default function SchedulesLayout({ children }: { children: React.ReactNode }) {
  return <PermissionGuard permission="schedules">{children}</PermissionGuard>;
}
