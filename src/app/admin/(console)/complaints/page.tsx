import type { Metadata } from "next";
import StaffComplaintList from "@/features/feedback/components/StaffComplaintList";

export const metadata: Metadata = { title: "Complaint management | Mutiara Line" };

export default function Page() {
  return <StaffComplaintList />;
}
