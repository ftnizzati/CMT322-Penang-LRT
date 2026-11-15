"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthContext";

export default function RequireStaff({
  children,
}: {
  children: ReactNode;
}) {
  const { currentUser } = useAuth();
  const router = useRouter();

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
    return (
      <p className="text-sm text-muted-foreground">
        Redirecting...
      </p>
    );
  }


  return <>{children}</>;
}