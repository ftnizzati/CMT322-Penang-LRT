import {
  getActivities,
  getAreas,
  getClosures,
  getLatestUpdates,
  getUrgentNotices,
} from "@/lib/data";
import HomeDashboard from "@/features/community/components/HomeDashboard";

// The sample data is date-based ("active now", "starts tomorrow"), so rebuild this page regularly.
export const revalidate = 3600;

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
