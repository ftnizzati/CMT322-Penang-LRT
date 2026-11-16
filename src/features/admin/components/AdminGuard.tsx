"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {

  const { currentUser, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isReady) return;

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

  }, [currentUser, isReady, router]);


  if (!isReady || !currentUser) {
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