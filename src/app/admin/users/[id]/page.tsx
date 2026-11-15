import UserDetail from "@/features/admin/components/UserDetail";

export default async function Page({
  params,
}:{
  params: Promise<{id:string}>
}){

  const { id } = await params;

  return <UserDetail id={id}/>;

}