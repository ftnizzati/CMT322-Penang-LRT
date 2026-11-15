"use client";

import DashboardCards from "./DashboardCards";
import ComplaintAnalytics from "./ComplaintAnalytics";
import RecentActivity from "./RecentActivity";
import QuickActions from "./QuickActions";

export default function AdminDashboard() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-muted-foreground">
          Overview of Mutiara Line community management activities.
        </p>
      </div>

      <DashboardCards />
      <div className="grid gap-6 lg:grid-cols-2">
        <ComplaintAnalytics />
        <RecentActivity />
      </div>

      <QuickActions />
    </div>
  );
}