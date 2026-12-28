"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Plus, Shield, UserCog } from "lucide-react";

import Skeleton from "@/components/shared/Skeleton";
import { inputClass } from "@/components/shared/FormField";
import { useSession } from "@/lib/useAppState";

const permissionLabels: Record<string,string> = {

  announcements:"Announcements",

  complaints:"Complaints",

  forum:"Forum",

  schedules:"Schedules",

  closures:"Road Closures",

  stations:"LRT Stations",

  feedback:"Feedback",

  users:"User Management",

};

export default function UserManagement() {
  const { ready, state } = useSession();

  const [query, setQuery] = useState("");
  const [role, setRole] = useState<"all" | "admin" | "staff">("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");

  const users = useMemo(() => {
  const keyword = query.trim().toLowerCase();

  return (state?.users ?? []).filter((user) => {

    // Hide community users from admin management
    if (user.role === "community") {
      return false;
    }

    const matchRole =
      role === "all"
        ? true
        : user.role === role;

    const matchStatus =
      status === "all"
        ? true
        : status === "active"
          ? user.active
          : !user.active;


    const matchKeyword =
      keyword === "" ||
      user.name.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword) ||
      (user.area ?? "")
        .toLowerCase()
        .includes(keyword);


    return (
      matchRole &&
      matchStatus &&
      matchKeyword
    );

  });

}, [state, query, role, status]);

  if (!ready) {
    return <Skeleton className="h-96" />;
  }

  return (
    <div className="flex flex-col gap-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold md:text-3xl">
            User Management
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage administrator and project team accounts with module access control.
          </p>
        </div>

        <Link
          href="/admin/users/create"
          className="btn btn-primary"
        >
          <Plus className="size-4" />
          Add User
        </Link>

      </div>

<div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">

        <div className="relative">

          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <input
            type="search"
            placeholder="Search name, email or department"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`${inputClass} pl-9`}
          />

        </div>

        <select
          value={role}
          onChange={(e) =>
            setRole(e.target.value as any)
          }
          className={inputClass}
        >
          <option value="all">
            All Roles
          </option>

          <option value="admin">
            Admin
          </option>

          <option value="staff">
            Staff
          </option>

        </select>
          
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as any)
          }
          className={inputClass}
        >
          <option value="all">
            All Status
          </option>

          <option value="active">
            Active
          </option>

          <option value="inactive">
            Inactive
          </option>

        </select>

      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">

        <table className="w-full text-left text-sm">

          <thead className="border-b border-border bg-muted/60">

            <tr>

              <th className="px-4 py-3">
                Name
              </th>

              <th className="px-4 py-3">
                Role
              </th>

              <th className="px-4 py-3">
                Department
              </th>

<th className="px-4 py-3">
  Access
</th>

              <th className="px-4 py-3">
                Status
              </th>

              <th className="px-4 py-3">
                Action
              </th>

            </tr>

          </thead>

          <tbody className="divide-y divide-border">

            {users.map((user) => (

              <tr
                key={user.id}
                className="hover:bg-muted/40"
              >

                <td className="px-4 py-3">

                  <div className="font-semibold">
                    {user.name}
                  </div>

                  <div className="text-xs text-muted-foreground">
                    {user.email}
                  </div>

                </td>

                <td className="px-4 py-3">

                  <span className="inline-flex items-center gap-2">

                    {user.role === "admin"
                      ? <Shield className="size-4 text-secondary" />
                      : <UserCog className="size-4" />
                    }

                    {user.role}

                  </span>

                </td>

                <td className="px-4 py-3">
                  {user.area ?? "-"}
                </td>

<td className="px-4 py-3">

  {
    user.role === "admin" ? (

      <span className="text-sm font-medium text-secondary">
        Full Access
      </span>

    ) : (

      <div className="flex flex-wrap gap-1">

        {
          (user.permissions ?? []).length > 0 ? (

            (user.permissions ?? []).map((permission)=>(

              <span
                key={permission}
                className="rounded-full bg-muted px-2 py-1 text-xs"
              >
                {
                  permissionLabels[permission]
                }
              </span>

            ))

          ) : (

            <span className="text-xs text-muted-foreground">
              No access assigned
            </span>

          )
        }

      </div>

    )
  }

</td>

                <td className="px-4 py-3">

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      user.active
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {user.active
                      ? "Active"
                      : "Inactive"}
                  </span>

                </td>

                <td className="px-4 py-3">

                  <Link
                    href={`/admin/users/${user.id}`}
                    className="font-medium text-secondary hover:underline"
                  >
                    Edit
                  </Link>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}