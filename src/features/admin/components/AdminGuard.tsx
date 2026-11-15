"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {

  const { currentUser } = useAuth();
  const router = useRouter();

console.log(
 "AUTH CURRENT USER",
 currentUser
);

  useEffect(() => {

    if (!currentUser) {
      router.replace("/login");
      return;
    }


    if (
      currentUser.role !== "admin" &&
      currentUser.role !== "staff"
    ) {
      router.replace("/");
    }

  }, [currentUser, router]);


  if (!currentUser) {
    return (
      <p className="text-sm text-muted-foreground">
        Checking access...
      </p>
    );
  }


  if (
    currentUser.role !== "admin" &&
    currentUser.role !== "staff"
  ) {
    return null;
  }


  return <>{children}</>;
}