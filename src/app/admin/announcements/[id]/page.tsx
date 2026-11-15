import type { Metadata } from "next";
import AnnouncementDetail from "@/features/announcements/components/AnnouncementDetail";

export const metadata: Metadata = {
  title: "Announcement | Mutiara Line",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <AnnouncementDetail id={id} />;
}