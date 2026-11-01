import type { Metadata } from "next";
import ForumModeration from "@/features/forum/components/ForumModeration";

export const metadata: Metadata = { title: "Forum moderation | Mutiara Line" };

export default function Page() {
  return <ForumModeration />;
}
