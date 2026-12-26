"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";

import FormField, { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";

import type { Announcement } from "@/types";
import { getAdminAnnouncements, updateAnnouncement } from "../server";

export default function AnnouncementDetail({
  id,
}: {
  id: string;
}) {
  const [announcement, setAnnouncement] = useState<Announcement>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getAdminAnnouncements()
      .then((data) => {
        setAnnouncement(data.find((a) => a.id === id)); // pick the one in the address
      })
      .catch(() => setAnnouncement(undefined))
      .finally(() => setReady(true));
  }, [id]);                                           // run again if the id changes


  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [affectedArea, setAffectedArea] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Draft");
  const [urgent, setUrgent] = useState(false);

  const [preview, setPreview] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);


  // Load announcement data after state is available
  useEffect(() => {
    if (announcement) {
      setTitle(announcement.title);
      setCategory(announcement.category);
      setLocation(announcement.location);
      setAffectedArea(announcement.affectedArea);
      setDescription(announcement.description);
      setStatus(announcement.status);
      setUrgent(announcement.urgent);
    }
  }, [announcement]);


  async function handleSave() {
    if (saving) return;
    setSaving(true);
    setSaved(false);
    try {
      const result = await updateAnnouncement(id, {
        title, category, location, affectedArea, description, status, urgent,
      });
      if (!result.ok) {
        alert(result.error);
        return;
      }
      setSaved(true);
    } catch {
      alert("Could not save the announcement. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return <Skeleton className="h-96" />;
  }


  if (!announcement) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h1 className="text-xl font-bold">
          Announcement not found
        </h1>

        <Link
          href="/admin/announcements"
          className="mt-4 inline-flex text-secondary hover:underline"
        >
          Back to announcements
        </Link>
      </div>
    );
  }


  return (
    <div className="flex flex-col gap-6">


      <Link
        href="/admin/announcements"
        className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:underline"
      >
        <ArrowLeft className="size-4" />

        Back to Announcement List
      </Link>



      <header className="rounded-2xl border border-border bg-card p-6 shadow-xs">

        <h1 className="text-2xl font-bold text-foreground md:text-3xl">
          Edit Announcement
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Update announcement details before publishing to the public portal.
        </p>

      </header>



      <form
        className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-xs"
      >


        <FormField
          id="title"
          label="Announcement Title"
        >
          {(props)=>(
            <input
              {...props}
              value={title}
              onChange={(e)=>setTitle(e.target.value)}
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
              onChange={(e)=>setCategory(e.target.value)}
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
              onChange={(e)=>setLocation(e.target.value)}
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
              onChange={(e)=>setAffectedArea(e.target.value)}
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
              rows={6}
              value={description}
              onChange={(e)=>setDescription(e.target.value)}
              className={`${inputClass} resize-y`}
            />
          )}

        </FormField>





        <div className="grid gap-4 md:grid-cols-2">


          <FormField
            id="status"
            label="Status"
          >

          {(props)=>(
            <select
              {...props}
              value={status}
              onChange={(e)=>setStatus(e.target.value)}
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




          <label className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm">

            <input
              type="checkbox"
              checked={urgent}
              onChange={(e)=>setUrgent(e.target.checked)}
            />

            <span className="font-medium">
              Urgent Announcement
            </span>

          </label>


        </div>





        <div className="flex flex-col gap-3">


          <label className="text-sm font-semibold">
            Attach Media
          </label>


          <input
            type="file"
            accept="image/*"
            onChange={(e)=>{

              const file = e.target.files?.[0];

              if(file){
                setPreview(URL.createObjectURL(file));
              }

            }}
          />



          {preview && (

            <img
              src={preview}
              alt="Announcement preview"
              className="max-h-72 rounded-lg border object-cover"
            />

          )}


        </div>





        <div className="flex flex-wrap items-center gap-3">


          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >

            Save Announcement

          </button>



          <button
            type="button"
            className="btn btn-outline"
          >

            <Upload className="size-4"/>

            Upload Media

          </button>



        </div>



        {saved && (

          <p
            role="status"
            className="text-sm font-medium text-green-600"
          >
            Announcement saved successfully.
          </p>

        )}



      </form>


    </div>
  );
}