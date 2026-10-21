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
  const urgentAnnouncements = announcements.flatMap((announcement) => {
    if (!("urgent" in announcement) || announcement.urgent !== true) return [];

    return [{
      id: announcement.id,
      title: announcement.title,
      location:
        "location" in announcement && typeof announcement.location === "string"
          ? announcement.location
          : announcement.affectedArea,
    }];
  });

  return (
    <div className="flex flex-col gap-5">
      <Hero />
      <HomeAlerts closures={closures} urgentAnnouncements={urgentAnnouncements} />

      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="latest-heading" className="flex flex-col gap-4">
          <SectionHeader title="Latest announcements" href="/announcements" linkLabel="All announcements" />
          <div className="grid gap-4 md:grid-cols-2">
            {announcements.slice(0, 4).map((a) => (
              <AnnouncementCard key={a.id} item={a} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SectionHeader title="Upcoming activities" href="/schedule" linkLabel="Full schedule" />
          <ActivityList items={activities.slice(0, 6)} />
        </section>
      </div>
    </div>
  );
}
