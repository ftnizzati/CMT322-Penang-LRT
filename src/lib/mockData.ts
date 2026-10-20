import { Closure, Announcement, Activity } from "@/types";

export const mockClosures: Closure[] = [
  { id: "c1", title: "Jalan Magazine lane closure", area: "George Town", type: "road", status: "ongoing", lat: 5.4164, lng: 100.3327, startDate: "2026-10-16", endDate: "2026-10-30", alternative: "Use Jalan Dr Lim Chwee Leong, then Jalan Prangin." },
  { id: "c2", title: "Macallum Street temporary walkway", area: "Lebuh Macallum", type: "pedestrian", status: "ongoing", lat: 5.4200, lng: 100.3400, startDate: "2026-09-30", endDate: "2026-12-19", alternative: "Cross at the signalised junction." },
  { id: "c3", title: "Sungai Nibong bus terminal walkway", area: "Sungai Nibong", type: "pedestrian", status: "ongoing", lat: 5.3330, lng: 100.2900, startDate: "2026-10-15", endDate: "2026-11-19", alternative: "Follow the yellow signs to the overhead bridge." },
  { id: "c4", title: "Jalan Jelutong shoplots access", area: "Jelutong", type: "business", status: "ongoing", lat: 5.3900, lng: 100.3120, startDate: "2026-10-08", endDate: "2026-11-07" },
];

export const mockAnnouncements: Announcement[] = [
  { id: "a1", title: "Night lane closure, Jalan Magazine", category: "Road closure", area: "George Town", date: "2026-10-19" },
  { id: "a2", title: "Pedestrian walkway, Macallum Street", category: "Pedestrian", area: "Lebuh Macallum", date: "2026-10-17" },
  { id: "a3", title: "Business access along Jalan Jelutong", category: "Business", area: "Jelutong", date: "2026-10-15" },
];

export const mockActivities: Activity[] = [
  { id: "t1", title: "Utility relocation", area: "Jelutong", startDate: "2026-10-08", endDate: "2026-11-07" },
  { id: "t2", title: "Bored piling, P12 to P15", area: "Komtar", startDate: "2026-10-16", endDate: "2026-10-30" },
  { id: "t3", title: "Girder launching, S40", area: "Sungai Nibong", startDate: "2026-10-23", endDate: "2026-10-25" },
];