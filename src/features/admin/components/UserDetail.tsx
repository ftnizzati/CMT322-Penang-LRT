"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import Skeleton from "@/components/shared/Skeleton";
import FormField, { inputClass } from "@/components/shared/FormField";
import { useSession } from "@/lib/useAppState";
import { updateUsers } from "@/lib/store";


const permissionOptions = [
  {
    id: "announcements",
    label: "Announcements",
  },
  {
    id: "complaints",
    label: "Complaints",
  },
  {
    id: "forum",
    label: "Forum Moderation",
  },
  {
    id: "schedules",
    label: "Schedules",
  },
  {
    id: "closures",
    label: "Road Closures",
  },
  {
    id: "stations",
    label: "LRT Stations",
  },
  {
    id: "feedback",
    label: "Feedback",
  },
];



export default function UserDetail({
  id,
}: {
  id: string;
}) {

  const { ready, state } = useSession();

  const router = useRouter();


  const user = useMemo(() => {

    return state?.users.find(
      (u) => u.id === id
    );

  }, [state, id]);



  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [phone,setPhone] = useState("");
  const [area,setArea] = useState("");

  const [role,setRole] =
    useState<"staff"|"admin">(
      "staff"
    );

  const [permissions,setPermissions] =
    useState<string[]>([]);

  const [active,setActive] =
    useState(true);



  useEffect(()=>{

    if(!user) return;


    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone ?? "");
    setArea(user.area ?? "");
    setRole(
      user.role === "admin"
      ? "admin"
      : "staff"
    );
    setPermissions(
      user.permissions ?? []
    );
    setActive(user.active);


    // Only reset the form when a different user is opened, not on every background refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[user?.id]);



  if(!ready){

    return (
      <Skeleton className="h-96"/>
    );

  }



  if(!user){

    return (
      <div>
        User not found.
      </div>
    );

  }




  function togglePermission(
    permission:string
  ){

    setPermissions((current)=>{

      if(
        current.includes(permission)
      ){

        return current.filter(
          item=>item!==permission
        );

      }


      return [
        ...current,
        permission
      ];

    });

  }




  function handleSave(){


    updateUsers((users)=>


      users.map((item)=>{


        if(item.id !== id){

          return item;

        }


        return {

          ...item,

          name,
          email,
          phone,
          area,
          role,
          active,

          permissions:
            role==="admin"

            ? permissionOptions.map(
                item=>item.id as any
              )

            : permissions as any,

        };


      })

    );


    router.push("/admin/users");

  }



  return (

<div className="flex flex-col gap-6">


<Link
href="/admin/users"
className="inline-flex items-center gap-2 text-secondary hover:underline"
>

<ArrowLeft className="size-4"/>

Back to User Management

</Link>



<div className="rounded-xl border bg-card p-6 shadow-xs">


<h1 className="text-2xl font-bold">
Edit User
</h1>


<p className="text-sm text-muted-foreground mt-1">
Update user information and access permissions.
</p>


</div>




<form
className="rounded-xl border bg-card p-6 shadow-xs flex flex-col gap-5"
>



<FormField id="name" label="Full Name">

{(props)=>(

<input
{...props}
className={inputClass}
value={name}
onChange={
e=>setName(e.target.value)
}
/>

)}

</FormField>




<FormField id="email" label="Email">

{(props)=>(

<input
{...props}
className={inputClass}
value={email}
onChange={
e=>setEmail(e.target.value)
}
/>

)}

</FormField>




<div className="grid md:grid-cols-2 gap-5">


<FormField id="phone" label="Phone">

{(props)=>(

<input
{...props}
className={inputClass}
value={phone}
onChange={
e=>setPhone(e.target.value)
}
/>

)}

</FormField>




<FormField id="role" label="Role">

{(props)=>(

<select
{...props}
className={inputClass}
value={role}
onChange={
e=>setRole(
e.target.value as "staff"|"admin"
)
}
>


<option value="staff">
Staff
</option>


<option value="admin">
Admin
</option>


</select>

)}

</FormField>


</div>





<FormField
id="area"
label="Department / Area"
>

{(props)=>(

<input
{...props}
className={inputClass}
value={area}
onChange={
e=>setArea(e.target.value)
}
/>

)}

</FormField>


<div className="flex flex-col gap-3">


<p className="font-medium">
Module Access
</p>



{
permissionOptions.map((item)=>(

<label
key={item.id}
className="flex items-center gap-3"
>


<input
type="checkbox"
checked={
permissions.includes(item.id)
}
onChange={()=>
togglePermission(item.id)
}
/>


{item.label}


</label>

))
}


</div>


<hr className="border-border" />


<label className="flex items-center gap-3">


<input
type="checkbox"
checked={active}
onChange={
e=>setActive(
e.target.checked
)
}
/>


Active Account


</label>





<div className="flex gap-3">


<button
type="button"
className="btn btn-primary"
onClick={handleSave}
>

Save Changes

</button>



<button
type="button"
className="btn btn-outline"
onClick={()=>
setActive(!active)
}
>

{
active
? "Deactivate"
: "Activate"
}


</button>


</div>



</form>


</div>

  );

}