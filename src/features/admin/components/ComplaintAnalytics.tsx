"use client";

import { useSession } from "@/lib/useAppState";

export default function ComplaintAnalytics() {
  const { state } = useSession();

  const categories =
    state?.feedback.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item.category] =
          (acc[item.category] ?? 0) + 1;

        return acc;
      },
      {}
    ) ?? {};


  const total =
    state?.feedback.length ?? 1;


  return (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-bold">
        Complaint Analytics
      </h2>

      <p className="mt-1 text-sm text-muted-foreground">
        Distribution of complaints by category.
      </p>


      <div className="mt-6 space-y-4">
        {Object.entries(categories).map(
          ([category, count]) => {
            const percentage =
              Math.round(
                (count / total) * 100
              );


            return (
              <div key={category}>
                <div className="flex justify-between text-sm">
                  <span>{category}</span>
                  <span>{percentage}%</span>
                </div>


                <div className="mt-2 h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-secondary"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>
              </div>
            );
          }
        )}
      </div>
    </section>
  );
}