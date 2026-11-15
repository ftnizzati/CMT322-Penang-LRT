"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import Skeleton from "@/components/shared/Skeleton";
import FormField, { inputClass } from "@/components/shared/FormField";

import { useSession } from "@/lib/useAppState";
import { updateState } from "@/lib/store";


export default function ScheduleDetail({
  id,
}:{
  id:string;
}){


const {
 ready,
 state
}=useSession();


const router = useRouter();



const schedule =
useMemo(()=>{

return state?.activities.find(
(item)=>item.id===id
);

},[
state,
id
]);



const [title,setTitle]=useState("");
const [location,setLocation]=useState("");
const [roads,setRoads]=useState("");
const [description,setDescription]=useState("");

const [startDate,setStartDate]=useState("");
const [endDate,setEndDate]=useState("");

const [status,setStatus]=useState<
"Ongoing"|"Upcoming"|"Completed"
>("Upcoming");


const [timeWindow,setTimeWindow]=useState("");



useEffect(()=>{

if(!schedule) return;


setTitle(schedule.title);
setLocation(schedule.location);
setRoads(schedule.roads);
setDescription(schedule.description);

setStartDate(schedule.startDate);
setEndDate(schedule.endDate);

setStatus(schedule.status);

setTimeWindow(schedule.timeWindow);


},[
schedule
]);




if(!ready){

return <Skeleton className="h-96"/>;

}



if(!schedule){

return (
<div>
Schedule not found.
</div>
);

}

function handleSave() {

  const updated = updateState((state) => ({
    ...state,

    activities: state.activities.map((item) =>
      item.id === id
        ? {
            ...item,
            title,
            location,
            roads,
            description,
            startDate,
            endDate,
            status,
            timeWindow,
          }
        : item
    ),
  }));


  if (!updated) {
    window.alert(
      "Failed to update schedule."
    );
    return;
  }


  window.alert( "Schedule updated successfully." );

  window.location.href = "/admin/schedules";

}

function handleDelete() {

  const confirmDelete =
    window.confirm(
      "Delete this schedule permanently?"
    );


  if (!confirmDelete) {
    return;
  }


  const deleted = updateState((state) => ({
    ...state,

    activities: state.activities.filter(
      (item) => item.id !== id
    ),
  }));


  if (!deleted) {
    alert("Failed to delete schedule.");
    return;
  }


  window.alert("Schedule deleted successfully.");

  window.location.href = "/admin/schedules";
}

return (

<div className="flex flex-col gap-6">


<Link
href="/admin/schedules"
className="inline-flex items-center gap-2 text-secondary hover:underline"
>

<ArrowLeft className="size-4"/>

Back to Schedule Management

</Link>




<div className="rounded-xl border bg-card p-6 shadow-xs">

<h1 className="text-2xl font-bold">

Edit Schedule

</h1>


<p className="mt-1 text-sm text-muted-foreground">

Update construction activity information.

</p>


</div>





<form
className="rounded-xl border bg-card p-6 shadow-xs flex flex-col gap-5"
>




<FormField
id="title"
label="Activity Title"
>

{(props)=>(

<input
{...props}
className={inputClass}
value={title}
onChange={
e=>setTitle(e.target.value)
}
/>

)}

</FormField>





<div className="grid md:grid-cols-2 gap-5">


<FormField
id="location"
label="Location"
>

{(props)=>(

<input
{...props}
className={inputClass}
value={location}
onChange={
e=>setLocation(e.target.value)
}
/>

)}

</FormField>



<FormField
id="roads"
label="Affected Road"
>

{(props)=>(

<input
{...props}
className={inputClass}
value={roads}
onChange={
e=>setRoads(e.target.value)
}
/>

)}

</FormField>


</div>





<div className="grid md:grid-cols-3 gap-5">


<FormField
id="startDate"
label="Start Date"
>

{(props)=>(

<input
{...props}
type="date"
className={inputClass}
value={startDate}
onChange={
e=>setStartDate(e.target.value)
}
/>

)}

</FormField>




<FormField
id="endDate"
label="End Date"
>

{(props)=>(

<input
{...props}
type="date"
className={inputClass}
value={endDate}
onChange={
e=>setEndDate(e.target.value)
}
/>

)}

</FormField>





<FormField
id="status"
label="Status"
>

{(props)=>(

<select
{...props}
className={inputClass}
value={status}
onChange={
e=>setStatus(
e.target.value as any
)
}
>

<option value="Upcoming">
Upcoming
</option>


<option value="Ongoing">
Ongoing
</option>


<option value="Completed">
Completed
</option>


</select>

)}

</FormField>



</div>





<FormField
id="timeWindow"
label="Time Window"
>

{(props)=>(

<input
{...props}
className={inputClass}
value={timeWindow}
onChange={
e=>setTimeWindow(e.target.value)
}
/>

)}

</FormField>





<FormField
id="description"
label="Description"
>

{(props)=>(

<textarea
{...props}
className={inputClass}
value={description}
onChange={
e=>setDescription(e.target.value)
}
/>

)}

</FormField>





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
className="btn btn-outline text-red-600"
onClick={handleDelete}
>

<Trash2 className="size-4"/>

Delete

</button>



</div>



</form>



</div>

);

}