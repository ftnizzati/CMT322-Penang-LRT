import type { Metadata } from "next";
import ForumList from "@/features/forum/components/ForumList";

export const metadata: Metadata = { title: "Community forum | Mutiara Line" };

export default function Page() {
  return <ForumList />;
}
