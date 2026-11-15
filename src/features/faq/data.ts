/**
 * Dummy content for the FAQ page (English only).
 * Phone numbers marked "sample" are made up for this prototype; replace them with the real ones.
 */

export type FaqCategory =
  | "About the project"
  | "Road closures & detours"
  | "Noise, dust & safety"
  | "Businesses & access"
  | "Complaints & forum";

export const FAQ_CATEGORIES: FaqCategory[] = [
  "About the project",
  "Road closures & detours",
  "Noise, dust & safety",
  "Businesses & access",
  "Complaints & forum",
];

export type Faq = {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  /** Extra words people may search for */
  keywords?: string[];
  link?: { href: string; label: string };
};

/** What a "What do you need help with?" tile does when clicked (used by SituationTiles). */
export type SituationAction =
  | { type: "topic"; category: string }
  | { type: "link"; href: string }
  | { type: "anchor"; href: string };

export type Situation = {
  id: string;
  label: string;
  hint: string;
  urgent?: boolean;
  action: SituationAction;
};

export const FAQS: Faq[] = [
  {
    id: "q1",
    category: "About the project",
    question: "What is the Mutiara Line?",
    answer:
      "It is the planned LRT line linking Bayan Lepas in the south-east of the island with Komtar in George Town. While it is built you will see works along roads such as Jalan Magazine, Jalan Jelutong and Lebuhraya Bayan Lepas. This portal tells you what is happening on each stretch.",
    keywords: ["lrt", "penang", "train", "komtar", "bayan lepas"],
  },
  {
    id: "q2",
    category: "About the project",
    question: "How do I find out what is happening on my street this week?",
    answer:
      "Open the Schedule and choose your area. Every activity shows the type of work (for example bored piling or girder launching), the dates and the working hours, so you know when to expect noise or lane changes.",
    keywords: ["timeline", "dates", "works", "activities", "schedule"],
    link: { href: "/schedule", label: "Open the schedule" },
  },
  {
    id: "q3",
    category: "About the project",
    question: "How will I be told before works start near my home or shop?",
    answer:
      "Official notices appear on the Announcements page, and urgent ones are pinned at the top of the home page. Notices are normally published at least seven days ahead. Emergency repairs are the only exception.",
    keywords: ["notice", "notification", "alert", "announcement"],
    link: { href: "/announcements", label: "Read announcements" },
  },
  {
    id: "q4",
    category: "Road closures & detours",
    question: "Which roads are closed right now, and where do I go instead?",
    answer:
      "The Interactive map shows every closure and diversion with its dates. Tap a marker to see the suggested alternative, for example the detour used when Jalan Magazine is closed at night.",
    keywords: ["closure", "map", "diversion", "blocked", "detour"],
    link: { href: "/map", label: "Open the map" },
  },
  {
    id: "q5",
    category: "Road closures & detours",
    question: "Why are some lane closures at night, and what should I expect as a driver?",
    answer:
      "Heavy lifting, such as launching girders between piers, is done late at night when roads are quiet. Expect cones, a lower speed limit and traffic marshals. The notice for each closure lists the exact hours and the route to take.",
    keywords: ["night", "lane", "traffic", "marshal", "girder"],
  },
  {
    id: "q6",
    category: "Road closures & detours",
    question: "The footpath outside my home is closed. Where do I walk?",
    answer:
      "A temporary walkway or marked crossing should be provided, like the one at Macallum Street. If it is blocked, unlit or too steep for a wheelchair or pram, report it as a complaint with a photo so the team can fix it.",
    keywords: ["pedestrian", "walkway", "wheelchair", "footpath", "accessible", "pram"],
    link: { href: "/complaints", label: "Report a blocked walkway" },
  },
  {
    id: "q7",
    category: "Noise, dust & safety",
    question: "I cannot sleep because of piling at night. What can I do?",
    answer:
      "First check the Schedule: night work such as piling is announced with its dates. If the noise is outside the announced hours, or much louder than expected, submit a complaint with the time it started and your address. A project officer will inspect the site.",
    keywords: ["noise", "piling", "drilling", "hours", "sleep", "loud"],
    link: { href: "/complaints", label: "Submit a noise complaint" },
  },
  {
    id: "q8",
    category: "Noise, dust & safety",
    question: "Dust and mud are covering the road and my shopfront. Who fixes it?",
    answer:
      "The contractor must damp down work areas, cover loose soil and wash truck wheels before they leave the site. If it is not being done, report the exact spot with a photo so it can be raised with the site manager.",
    keywords: ["dust", "mud", "dirty", "environment", "cleanliness", "debris"],
    link: { href: "/complaints", label: "Report dust or mud" },
  },
  {
    id: "q9",
    category: "Noise, dust & safety",
    question: "Can I go inside the fence for a photo or a closer look?",
    answer:
      "No. Only authorised workers may enter a construction area, because of moving machinery and falling objects. Take photos from the public side of the barrier and keep clear of cranes and trucks.",
    keywords: ["barrier", "site", "danger", "hazard", "photo", "fence"],
  },
  {
    id: "q10",
    category: "Businesses & access",
    question: "Will customers still be able to reach my shop?",
    answer:
      "Shop access is kept open wherever possible. When it changes, the announcement names the affected shoplots, as it did for Jalan Jelutong, and gives the alternative entrance, parking or loading area.",
    keywords: ["shop", "business", "customers", "parking", "loading", "trade"],
    link: { href: "/announcements", label: "See access notices" },
  },
  {
    id: "q11",
    category: "Businesses & access",
    question: "The works have cut my sales. Who do I talk to?",
    answer:
      "Submit a complaint under Business Access so it is logged and tracked, then call the Community Liaison Office listed below to speak to an officer in person. Keep photos and dates of the disruption.",
    keywords: ["compensation", "loss", "liaison", "sales", "income"],
    link: { href: "/complaints", label: "Submit a complaint" },
  },
  {
    id: "q12",
    category: "Complaints & forum",
    question: "How do I make a complaint?",
    answer:
      "Log in, open Complaints and fill in the form: type of problem, place, date and what happened. Add up to three photos if you can. You get a reference number straight away, such as MUT-2026-1007.",
    keywords: ["feedback", "report", "submit", "form"],
    link: { href: "/complaints", label: "Go to the complaint form" },
  },
  {
    id: "q13",
    category: "Complaints & forum",
    question: "How do I check on my complaint?",
    answer:
      "Open My complaints. Each one shows its stage (Received, Under Review, In Progress or Resolved) and any official reply. You can also type the reference number to jump straight to it.",
    keywords: ["track", "status", "reference number", "response"],
    link: { href: "/my-complaints", label: "Track my complaints" },
  },
  {
    id: "q14",
    category: "Complaints & forum",
    question: "Complaint or forum post: which should I use?",
    answer:
      "Use a complaint when something needs fixing: it is private, gets a reference number and an official reply. Use the forum for open discussion with neighbours, such as the best detour at midnight.",
    keywords: ["community", "discussion", "post", "difference"],
    link: { href: "/forum", label: "Visit the forum" },
  },
];

/* ------------------------------------------------------------------ */
/* Contact directory                                                   */
/* ------------------------------------------------------------------ */

export type Tone = "primary" | "secondary" | "warn" | "success";

export type DirectoryEntry = {
  id: string;
  name: string;
  /** Short line under the name */
  focus: string;
  tone: Tone;
  /** Person to ask for (sample names for the prototype) */
  person?: string;
  phone?: string;
  email?: string;
  website?: string;
  hours: string;
  /** true when the details are made up for the prototype */
  sample?: boolean;
};

export const DIRECTORY: DirectoryEntry[] = [
  {
    id: "c1",
    name: "MRT Careline",
    focus: "General enquiries and urgent site issues",
    tone: "primary",
    phone: "1800-88-6782",
    email: "feedback_pml@mymrt.com.my",
    website: "https://laluanmutiara.mymrt.com.my/",
    hours: "Phone: 24 hours, every day",
  },
  {
    id: "c2",
    name: "Community Liaison Office",
    focus: "Residents and shop owners near the works",
    tone: "secondary",
    person: "Liaison Officer: Aishah Karim",
    phone: "04-555 0142",
    email: "liaison@example.my",
    hours: "Mon to Fri: 9:00 AM to 5:00 PM",
    sample: true,
  },
  {
    id: "c3",
    name: "Traffic Control Room",
    focus: "Road closures, diversions and traffic marshals",
    tone: "warn",
    person: "Duty Officer",
    phone: "04-555 0199",
    email: "traffic@example.my",
    hours: "24 hours, every day",
    sample: true,
  },
  {
    id: "c4",
    name: "City Council Complaints Unit",
    focus: "Roads, drains and street lights outside the works",
    tone: "success",
    person: "Unit Officer: Lim Wei Jie",
    phone: "04-555 0170",
    email: "aduan@example.my",
    hours: "Mon to Fri: 8:00 AM to 5:00 PM",
    sample: true,
  },
];

/* ------------------------------------------------------------------ */
/* Emergency and safety information                                    */
/* ------------------------------------------------------------------ */

export const EMERGENCY_NUMBERS: { id: string; label: string; number: string; note: string }[] = [
  { id: "e1", label: "Police and ambulance", number: "999", note: "Accidents, injuries, crime or immediate danger" },
  { id: "e2", label: "Fire and rescue", number: "994", note: "Fire, gas smell or someone trapped" },
  { id: "e3", label: "MRT Careline", number: "1800-88-6782", note: "Hazards at a construction site, such as a fallen barrier" },
];

export type SafetyCard = {
  id: string;
  title: string;
  text: string;
  tone: Tone;
  link?: { href: string; label: string };
};

export const SAFETY_CARDS: SafetyCard[] = [
  {
    id: "s1",
    title: "Worksite safety zones",
    text: "Stay behind barriers and hoarding at all times, even for a shortcut. Cranes, trucks and open excavations are dangerous. Keep children and pets close.",
    tone: "warn",
  },
  {
    id: "s2",
    title: "Traffic and pedestrian guidance",
    text: "Use the marked temporary walkways, obey detour signs and follow traffic marshals, especially at night. Never cross a closed lane to save time.",
    tone: "primary",
    link: { href: "/map", label: "Check closures on the map" },
  },
  {
    id: "s3",
    title: "Report hazards early",
    text: "Loose barriers, unlit walkways, open trenches or large potholes should be reported straight away. Add a photo and the exact spot so it can be fixed faster.",
    tone: "success",
    link: { href: "/complaints", label: "Submit a complaint" },
  },
];
