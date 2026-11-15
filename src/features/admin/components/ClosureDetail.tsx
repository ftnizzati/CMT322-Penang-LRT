"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import Skeleton from "@/components/shared/Skeleton";
import FormField, {
  inputClass,
} from "@/components/shared/FormField";

import { useSession } from "@/lib/useAppState";
import { updateState } from "@/lib/store";


export default function ClosureDetail({
  id,
}: {
  id: string;
}) {

  const {
    ready,
    state,
  } = useSession();


  const router = useRouter();



  const closure = useMemo(() => {

    return state?.zones.find(
      (item) => item.id === id
    );

  }, [
    state,
    id
  ]);




  const [name, setName] =
    useState("");

  const [area, setArea] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [startDate, setStartDate] =
    useState("");

  const [endDate, setEndDate] =
    useState("");

  const [alternativeRoute, setAlternativeRoute] =
    useState("");

  const [lat, setLat] =
    useState("");

  const [lng, setLng] =
    useState("");



  useEffect(() => {

    if (!closure) return;


    setName(closure.name);
    setArea(closure.area);
    setDescription(closure.description);

    setStartDate(closure.startDate);
    setEndDate(closure.endDate);

    setAlternativeRoute(
      closure.alternativeRoute ?? ""
    );

    setLat(
      String(closure.lat)
    );

    setLng(
      String(closure.lng)
    );


  }, [
    closure
  ]);




  if (!ready) {

    return (
      <Skeleton className="h-96" />
    );

  }



  if (!closure) {

    return (
      <div>
        Closure not found.
      </div>
    );

  }



  function handleSave() {


    const updated =
      updateState((state) => ({

        ...state,

        zones:
          state.zones.map((item) =>

            item.id === id

              ?

              {
                ...item,

                name,
                area,
                description,

                startDate,
                endDate,

                alternativeRoute,

                lat:
                  Number(lat),

                lng:
                  Number(lng),

              }

              :

              item

          ),

      }));



    if (!updated) {

      alert(
        "Failed to update closure."
      );

      return;

    }



    alert(
      "Road closure updated successfully."
    );


    router.push(
      "/admin/closures"
    );

  }





  function handleDelete() {


    const confirmDelete =
      window.confirm(
        "Delete this road closure permanently?"
      );


    if (!confirmDelete) {
      return;
    }



    const deleted =
      updateState((state) => ({

        ...state,

        zones:
          state.zones.filter(
            (item) =>
              item.id !== id
          ),

      }));



    if (!deleted) {

      alert(
        "Failed to delete closure."
      );

      return;

    }



    alert(
      "Road closure deleted successfully."
    );


    router.push(
      "/admin/closures"
    );


  }





  return (

    <div className="flex flex-col gap-6">


      <Link
        href="/admin/closures"
        className="inline-flex items-center gap-2 text-secondary hover:underline"
      >

        <ArrowLeft className="size-4" />

        Back to Road Closure Management

      </Link>




      <div className="rounded-xl border bg-card p-6 shadow-xs">

        <h1 className="text-2xl font-bold">
          Edit Road Closure
        </h1>


        <p className="mt-1 text-sm text-muted-foreground">
          Update closure information shown on the public map.
        </p>

      </div>





      <form
        className="rounded-xl border bg-card p-6 shadow-xs flex flex-col gap-5"
      >


        <FormField
          id="name"
          label="Closure Title"
        >

          {(props) => (

            <input
              {...props}
              className={inputClass}
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
            />

          )}

        </FormField>





        <div className="grid md:grid-cols-2 gap-5">


          <FormField
            id="area"
            label="Area"
          >

            {(props) => (

              <input
                {...props}
                className={inputClass}
                value={area}
                onChange={(e) =>
                  setArea(e.target.value)
                }
              />

            )}

          </FormField>



          <FormField
            id="alternativeRoute"
            label="Alternative Route"
          >

            {(props) => (

              <input
                {...props}
                className={inputClass}
                value={alternativeRoute}
                onChange={(e) =>
                  setAlternativeRoute(
                    e.target.value
                  )
                }
              />

            )}

          </FormField>


        </div>





        <div className="grid md:grid-cols-2 gap-5">


          <FormField
            id="startDate"
            label="Start Date"
          >

            {(props) => (

              <input
                {...props}
                type="date"
                className={inputClass}
                value={startDate}
                onChange={(e) =>
                  setStartDate(
                    e.target.value
                  )
                }
              />

            )}

          </FormField>




          <FormField
            id="endDate"
            label="End Date"
          >

            {(props) => (

              <input
                {...props}
                type="date"
                className={inputClass}
                value={endDate}
                onChange={(e) =>
                  setEndDate(
                    e.target.value
                  )
                }
              />

            )}

          </FormField>


        </div>





        <div className="grid md:grid-cols-2 gap-5">


          <FormField
            id="lat"
            label="Latitude"
          >

            {(props) => (

              <input
                {...props}
                type="number"
                step="any"
                className={inputClass}
                value={lat}
                onChange={(e) =>
                  setLat(
                    e.target.value
                  )
                }
              />

            )}

          </FormField>




          <FormField
            id="lng"
            label="Longitude"
          >

            {(props) => (

              <input
                {...props}
                type="number"
                step="any"
                className={inputClass}
                value={lng}
                onChange={(e) =>
                  setLng(
                    e.target.value
                  )
                }
              />

            )}

          </FormField>


        </div>





        <FormField
          id="description"
          label="Description"
        >

          {(props) => (

            <textarea
              {...props}
              rows={4}
              className={inputClass}
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value
                )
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

            <Trash2 className="size-4" />

            Delete

          </button>


        </div>



      </form>



    </div>

  );

}