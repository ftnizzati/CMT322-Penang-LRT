import type { FeedbackCategory, FeedbackStatus } from "@/types";

export const COMPLAINT_CATEGORIES: { value: FeedbackCategory; hint: string }[] = [
  { value: "Construction Noise", hint: "Piling, drilling or machinery noise, especially at night" },
  { value: "Safety Concern", hint: "Hazards for pedestrians, motorists or nearby residents" },
  { value: "Road Closure", hint: "Closures, diversions or unclear signage" },
  { value: "Pedestrian Access", hint: "Blocked footpaths, walkways or crossings" },
  { value: "Business Access", hint: "Customer access, parking or loading problems" },
  { value: "Dust & Cleanliness", hint: "Dust, mud, debris or rubbish from the site" },
  { value: "Construction Schedule", hint: "Works outside the notified dates or hours" },
  { value: "Other", hint: "Any other problem caused by the construction works" },
];

/** Order in which a complaint moves through the process. */
export const STATUS_FLOW: FeedbackStatus[] = ["Received", "Under Review", "In Progress", "Resolved"];

export const STATUS_DESCRIPTION: Record<FeedbackStatus, string> = {
  Received: "Your complaint is logged and a reference number has been issued.",
  "Under Review": "A project officer is checking the details.",
  "In Progress": "Action is being taken to fix the problem.",
  Resolved: "The issue has been addressed. You can reopen it if the problem continues.",
};

export const LIMITS = {
  titleMin: 5,
  titleMax: 100,
  descriptionMin: 20,
  descriptionMax: 1500,
  photos: 3,
  messageMax: 1000,
} as const;

/** Suggestions for the location field. */
export const LOCATION_SUGGESTIONS = [
  "Komtar, George Town",
  "Jalan Magazine, George Town",
  "Lebuh Macallum, George Town",
  "Jalan Jelutong, Jelutong",
  "Jalan Masjid Negeri, Gelugor",
  "Lebuhraya Bayan Lepas, Sungai Nibong",
  "Persiaran Bayan Indah, Queensbay",
  "Jalan Sultan Azlan Shah, Bayan Lepas",
];

/** Ready-made replies that staff can insert and edit. */
export const RESPONSE_TEMPLATES: { label: string; text: string }[] = [
  {
    label: "Acknowledge and investigate",
    text: "Thank you for bringing this to our attention. We have recorded your complaint and a project officer will inspect the location and update you within three working days.",
  },
  {
    label: "Contractor instructed",
    text: "Thank you for reporting this. The contractor has been instructed to take corrective action at this location and we will check that it has been completed.",
  },
  {
    label: "Issue resolved",
    text: "The issue you reported has been addressed and our team has inspected the site. If the problem continues, please reopen this complaint and let us know.",
  },
];
