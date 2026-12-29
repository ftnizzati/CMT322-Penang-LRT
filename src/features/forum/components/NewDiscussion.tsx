"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import FormField, { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { useAuth } from "@/features/auth/AuthContext";
import type { FeedbackAttachment, SessionUser } from "@/types";
import { createPost } from "../actions";
import { FORUM_CATEGORIES, FORUM_IMAGE_LIMITS, FORUM_LIMITS } from "../constants";
import ForumImageUploader from "./ForumImageUploader";

/** Full page for starting a discussion. Guests are sent to log in by RequireAuth. */
export default function NewDiscussion() {
  const { currentUser: user } = useAuth();
  if (!user) return <Skeleton className="h-96" />;
  return <Form user={user} />;
}

function Form({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [v, setV] = useState({ category: "", title: "", body: "" });
  const [photos, setPhotos] = useState<FeedbackAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || uploading) return;
    setBusy(true);
    const r = await createPost({ ...v, attachments: photos });
    if (!r.ok) {
      setBusy(false);
      setError(r.error);
      return;
    }
    router.push(`/forum/${r.data.id}`);
  }

  const hint = FORUM_CATEGORIES.find((c) => c.value === v.category)?.hint;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <Link href="/forum" className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-secondary hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />Community forum
      </Link>

      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Community</p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Start a discussion</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Posting as <span className="font-medium text-foreground">{user.name}</span>. For a problem that needs action, <Link href="/complaints" className="font-medium text-secondary hover:underline">submit a complaint</Link> instead.
        </p>
      </header>

      <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs md:p-7">
        <FormField id="post-category" label="Topic" required hint={hint}>
          {(p) => (
            <select {...p} value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })} className={inputClass}>
              <option value="">Choose a topic…</option>
              {FORUM_CATEGORIES.map((c) => <option key={c.value}>{c.value}</option>)}
            </select>
          )}
        </FormField>
        <FormField id="post-title" label="Title" required hint={`${FORUM_LIMITS.titleMin} to ${FORUM_LIMITS.titleMax} characters`}>
          {(p) => <input {...p} value={v.title} maxLength={FORUM_LIMITS.titleMax} onChange={(e) => setV({ ...v, title: e.target.value })} className={inputClass} />}
        </FormField>
        <FormField id="post-body" label="Message" required hint={`${v.body.trim().length}/${FORUM_LIMITS.bodyMax} characters`}>
          {(p) => <textarea {...p} rows={8} value={v.body} maxLength={FORUM_LIMITS.bodyMax} onChange={(e) => setV({ ...v, body: e.target.value })} className={`${inputClass} resize-y`} />}
        </FormField>
        <section aria-labelledby="photos-heading" className="flex flex-col gap-3 border-t border-border pt-5">
          <div>
            <h2 id="photos-heading" className="text-base font-semibold text-navy">
              Add Photos <span className="text-sm font-normal text-muted-foreground">(Optional)</span>
            </h2>
            <p className="text-sm text-muted-foreground">Up to {FORUM_IMAGE_LIMITS.count} images to show what you are talking about.</p>
          </div>
          <ForumImageUploader photos={photos} onChange={setPhotos} onBusyChange={setUploading} />
        </section>

        <p className="text-xs text-muted-foreground">Please keep to the community guidelines: be respectful and do not share personal details.</p>
        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">{error}</p>
        )}
        <div className="flex flex-wrap gap-3 border-t border-border pt-5">
          <button type="submit" disabled={busy || uploading} className="btn btn-primary h-10 px-5 disabled:opacity-60">
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Post discussion
          </button>
          <Link href="/forum" className="btn btn-outline h-10">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
