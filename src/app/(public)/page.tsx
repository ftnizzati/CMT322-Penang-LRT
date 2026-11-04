import {
  getActivities,
  getAreas,
  getClosures,
  getLatestUpdates,
  getUrgentNotices,
} from "@/lib/data";
import HomeDashboard from "@/features/community/components/HomeDashboard";

export default async function Home() {
  const [closures, latestUpdates, activities, urgentNotices, areas] = await Promise.all([
    getClosures(),
    getLatestUpdates(),
    getActivities(),
    getUrgentNotices(),
    getAreas(),
  ]);

  return (
    <HomeDashboard
      closures={closures}
      announcements={latestUpdates}
      activities={activities}
      urgentNotices={urgentNotices}
      areas={areas}
    />
  );
}
