import type { Metadata } from "next";
import Link from "next/link";
import { ListChecks } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import RequireAuth from "@/features/auth/components/RequireAuth";
import ComplaintForm from "@/features/feedback/components/ComplaintForm";
import ComplaintSidebar from "@/features/feedback/components/ComplaintSidebar";

export const metadata: Metadata = { title: "Submit a complaint | Mutiara Line" };

export default function Page() {
  return (
    <RequireAuth>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Complaints"
          title="Submit a complaint"
          description="Tell the project management team about a problem caused by the construction works. You will get a reference number so you can follow the response."
          actions={
            <Link href="/my-complaints" className="btn btn-outline">
              <ListChecks className="size-4" aria-hidden="true" />
              Track my complaints
            </Link>
          }
        />
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
          <ComplaintForm />
          <ComplaintSidebar />
        </div>
      </div>
    </RequireAuth>
  );
}
