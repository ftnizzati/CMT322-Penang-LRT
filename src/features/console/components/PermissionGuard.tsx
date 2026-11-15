"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/features/auth/AuthContext";

export default function PermissionGuard({
  permission,
  children,
}: {
  permission: string;
  children: React.ReactNode;
}) {

  const { currentUser } = useAuth();

  const router = useRouter();

const user = currentUser;

  const hasAccess =
    user?.role === "admin" ||
    user?.permissions?.includes(
      permission as any
    );


  useEffect(() => {

    if (!user) {
      return;
    }


    if (!hasAccess) {

      // optional:
      // remove this if you prefer showing page only
      return;

    }

  }, [
    user,
    hasAccess,
  ]);

console.log("CURRENT USER", user);
console.log("CHECK PERMISSION", permission);
console.log("HAS ACCESS", hasAccess);

  if (
    user &&
    !hasAccess
  ) {

    return (
      <div className="flex min-h-[400px] w-[800px] items-center justify-center">

        <div className="max-w-md rounded-xl border bg-card p-8 text-center shadow-sm">

          <h1 className="text-2xl font-bold">
            Access Restricted
          </h1>


          <p className="mt-3 text-sm text-muted-foreground">
            You do not have permission to access this module.
            Please contact the system administrator if you
            require additional access.
          </p>


          <Link
            href="/admin"
            className="btn btn-primary mt-6 inline-flex"
          >
            Back to Dashboard
          </Link>


        </div>

      </div>
    );

  }


  return (
    <>
      {children}
    </>
  );
}