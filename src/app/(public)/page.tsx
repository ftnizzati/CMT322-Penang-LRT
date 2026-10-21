import {
  getActivities,
  getAnnouncements,
  getAreas,
  getClosures,
  getUrgentNotices,
} from "@/lib/data";
import HomeDashboard from "@/features/community/components/HomeDashboard";

export default async function Home() {
  const [closures, announcements, activities, urgentNotices, areas] = await Promise.all([
    getClosures(),
    getAnnouncements(),
    getActivities(),
    getUrgentNotices(),
    getAreas(),
  ]);

  return (
    <HomeDashboard
      closures={closures}
      announcements={announcements}
      activities={activities}
      urgentNotices={urgentNotices}
      areas={areas}
    />
  );
}
