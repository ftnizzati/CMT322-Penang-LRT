"use client";

import { useRouter } from "next/navigation";
import { createAnnouncement } from "../server";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";

import FormField, {
  inputClass,
} from "@/components/shared/FormField";


export default function CreateAnnouncement() {

  const [title,setTitle] = useState("");
  const [category,setCategory] = useState("Road Closure");
  const [location,setLocation] = useState("");
  const [affectedArea,setAffectedArea] = useState("");
  const [description,setDescription] = useState("");

  const [status,setStatus] = useState("Draft");
  const [urgent,setUrgent] = useState(false);

  const [preview,setPreview] = useState("");
  const [saving,setSaving] = useState(false);

  const router = useRouter();

  async function handleSubmit(e:React.FormEvent){
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    try {
      const result = await createAnnouncement({
        title, category, location, affectedArea, description, status, urgent,
      });

      if (!result.ok) {
        alert(result.error);
        return;
      }

      alert("Announcement saved!");
      router.push("/admin/announcements");
    } catch {
      alert("Could not save the announcement. Please try again.");
    } finally {
      setSaving(false);
    }
  }


  return (

    <div className="flex flex-col gap-6">


      <Link
        href="/admin/announcements"
        className="inline-flex items-center gap-2 text-secondary hover:underline"
      >

        <ArrowLeft className="size-4"/>

        Back to Announcement List

      </Link>



      <div>

        <h1 className="text-3xl font-bold text-foreground">
          Create Announcement
        </h1>


        <p className="mt-1 text-sm text-muted-foreground">
          Create a new public announcement for Mutiara Line updates.
        </p>

      </div>



      <form
        onSubmit={handleSubmit}
        className="
        flex flex-col gap-5
        rounded-xl
        border border-border
        bg-card
        p-6
        shadow-xs
        "
      >


        <FormField
          id="title"
          label="Announcement Title"
        >

        {(props)=>(

          <input
            {...props}
            value={title}
            onChange={
              e=>setTitle(e.target.value)
            }
            className={inputClass}
          />

        )}

        </FormField>




        <FormField
          id="category"
          label="Category"
        >

        {(props)=>(

          <select
            {...props}
            value={category}
            onChange={
              e=>setCategory(e.target.value)
            }
            className={inputClass}
          >

            <option>
              Road Closure
            </option>

            <option>
              Construction Schedule
            </option>

            <option>
              Business Access
            </option>

            <option>
              Pedestrian Access
            </option>

            <option>
              General Announcement
            </option>


          </select>

        )}

        </FormField>




        <FormField
          id="location"
          label="Location"
        >

        {(props)=>(

          <input
            {...props}
            value={location}
            onChange={
              e=>setLocation(e.target.value)
            }
            className={inputClass}
          />

        )}

        </FormField>




        <FormField
          id="affected"
          label="Affected Area"
        >

        {(props)=>(

          <input
            {...props}
            value={affectedArea}
            onChange={
              e=>setAffectedArea(e.target.value)
            }
            className={inputClass}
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
            rows={5}
            value={description}
            onChange={
              e=>setDescription(e.target.value)
            }
            className={`${inputClass} resize-y`}
          />

        )}

        </FormField>




        <div className="grid gap-5 md:grid-cols-2">


          <FormField
            id="status"
            label="Status"
          >

          {(props)=>(

            <select
              {...props}
              value={status}
              onChange={
                e=>setStatus(e.target.value)
              }
              className={inputClass}
            >

              <option>
                Draft
              </option>

              <option>
                Published
              </option>


            </select>

          )}

          </FormField>




          <label
            className="
            flex items-center gap-3
            rounded-lg
            border
            p-3
            "
          >

            <input
              type="checkbox"
              checked={urgent}
              onChange={
                e=>setUrgent(e.target.checked)
              }
            />

            <span>
              Mark as urgent announcement
            </span>

          </label>


        </div>





        <div className="flex flex-col gap-3">


          <label className="font-medium">

            Attach Media

          </label>


          <input
            type="file"
            accept="image/*"
            onChange={(e)=>{

              const file =
              e.target.files?.[0];


              if(file){

                setPreview(
                  URL.createObjectURL(file)
                );

              }

            }}
          />



          {
            preview &&

            <img
              src={preview}
              alt="Preview"
              className="
              max-h-72
              rounded-lg
              border
              object-cover
              "
            />

          }


        </div>




        <div className="flex gap-3">


          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >

            Create Announcement

          </button>



          <button
            type="button"
            className="btn btn-outline"
          >

            <Upload
              className="size-4"
            />

            Upload Media

          </button>


        </div>


      </form>


    </div>

  );

}