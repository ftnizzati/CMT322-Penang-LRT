import type { Metadata } from "next";
import CreateAnnouncement from "@/features/announcements/components/CreateAnnouncement";


export const metadata: Metadata = {
  title:"Create Announcement | Mutiara Line"
};


export default function Page(){

  return (
    <CreateAnnouncement/>
  );

}