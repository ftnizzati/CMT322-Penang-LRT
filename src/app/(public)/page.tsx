import { getClosures, getAnnouncements, getActivities } from "@/lib/data";
import Hero from "@/features/community/components/Hero";
import HomeAlerts from "@/features/community/components/HomeAlerts";
import AnnouncementCard from "@/features/community/components/AnnouncementCard";
import ActivityList from "@/features/community/components/ActivityList";
import SectionHeader from "@/components/SectionHeader";

export default async function Home() {
  const [closures, announcements, activities] = await Promise.all([
    getClosures(),
    getAnnouncements(),
    getActivities(),
  ]);

  return (
    <>
      <Hero />
      <HomeAlerts closures={closures} />

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionHeader title="Latest announcements" href="/announcements" />
          <div className="grid gap-4 md:grid-cols-2">
            {announcements.slice(0, 3).map((a) => (
              <AnnouncementCard key={a.id} item={a} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeader title="Upcoming activities" href="/schedule" />
          <ActivityList items={activities.slice(0, 3)} />
        </section>
      </div>
    </>
  );
}

