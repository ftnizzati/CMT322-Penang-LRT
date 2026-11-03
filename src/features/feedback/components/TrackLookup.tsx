"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import FormField, { inputClass } from "@/components/shared/FormField";
import { useSession } from "@/lib/useAppState";

/** Find a complaint with its reference number (and the email used, for visitors without an account). */
export default function TrackLookup({ defaultReference = "" }: { defaultReference?: string }) {
  const router = useRouter();
  const { state, user, isStaff } = useSession();
  const [reference, setReference] = useState(defaultReference);
  const [error, setError] = useState("");

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!state) return;

    const wanted = reference.trim().toUpperCase();
    if (!wanted) {
      setError("Enter the reference number you received, for example MUT-2026-1007.");
      return;
    }

    const found = state.feedback.find((f) => f.ref.toUpperCase() === wanted);
    const allowed = !!found && ((!!user && found.userId === user.id) || isStaff);
    if (!found || !allowed) {
      setError("We could not find one of your complaints with that reference number. Check it and try again.");
      return;
    }
    router.push(`/my-complaints/${found.ref}`);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div>
        <h2 className="text-lg font-semibold text-navy">Find by reference number</h2>
        <p className="text-sm text-muted-foreground">Use the number you received when you submitted.</p>
      </div>

      <FormField id="track-reference" label="Reference number" required>
        {(props) => (
          <input {...props} type="text" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="MUT-2026-1007" autoComplete="off" className={`${inputClass} font-mono uppercase`} />
        )}
      </FormField>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-primary h-10">
        <Search className="size-4" aria-hidden="true" />
        Open complaint
      </button>
    </form>
  );
}
