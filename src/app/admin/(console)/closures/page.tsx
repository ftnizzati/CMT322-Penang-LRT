import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Closure Management | Mutiara Line",
};

export default function Page() {
  redirect("/admin/map#closures-heading");
}