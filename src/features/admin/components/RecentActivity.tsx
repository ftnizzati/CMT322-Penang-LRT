"use client";

import { useSession } from "@/lib/useAppState";

export default function RecentActivity() {

  const { state } = useSession();


  const complaints =
    state?.feedback.slice(0,5) ?? [];


  return (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">

      <h2 className="text-xl font-bold">
        Recent Complaints
      </h2>


      <div className="mt-4 space-y-3">

        {complaints.map((item)=>(
          <div
            key={item.ref}
            className="rounded-lg border border-border p-3"
          >

            <p className="font-medium">
              {item.title}
            </p>

            <p className="text-sm text-muted-foreground">
              {item.ref} · {item.status}
            </p>

          </div>
        ))}

      </div>

    </section>
  );
}