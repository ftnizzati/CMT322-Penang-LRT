"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {

  const { currentUser, authReady } = useAuth();
  const router = useRouter();

  useEffect(() => {

    // Wait until the saved login has been read, otherwise a logged-in user is bounced to /login.
    if (!authReady) return;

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

  }, [currentUser, authReady, router]);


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