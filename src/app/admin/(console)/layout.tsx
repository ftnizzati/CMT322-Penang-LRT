import PermissionGuard from "@/features/console/components/PermissionGuard";


export default function Layout({
children,
}:{
children:React.ReactNode;
}){


return (

<PermissionGuard permission="schedules">

{children}

</PermissionGuard>

);


}