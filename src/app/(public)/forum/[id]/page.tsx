import type { Metadata } from "next";
import ThreadView from "@/features/forum/components/ThreadView";

export const metadata: Metadata = { title: "Discussion | Mutiara Line" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ThreadView postId={id} />;
}
