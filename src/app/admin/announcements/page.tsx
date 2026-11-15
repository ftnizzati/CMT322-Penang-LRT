import type { Metadata } from "next";
import AnnouncementList from "@/features/announcements/components/AnnouncementList";

export const metadata: Metadata = {
  title: "Announcement Management | Mutiara Line",
};

export default function Page() {
  return <AnnouncementList />;
}