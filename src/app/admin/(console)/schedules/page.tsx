import PermissionGuard from "@/features/console/components/PermissionGuard";
import ScheduleManagement from "@/features/admin/components/ScheduleManagement";


export default function Page(){

  return (

    <PermissionGuard permission="schedules">

      <ScheduleManagement />

    </PermissionGuard>

  );

}