"use client";

import DashboardCards from "./DashboardCards";

// DashboardCards already renders the header, the attention tiles, this week's works,
// complaint analytics, recent complaints and quick actions, so this is just the entry point.
export default function AdminDashboard() {
  return <DashboardCards />;
}