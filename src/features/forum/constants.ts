import type { ForumCategory } from "@/types";

export const FORUM_CATEGORIES: { value: ForumCategory; hint: string }[] = [
  { value: "Traffic & Routes", hint: "Diversions, detours and travel times" },
  { value: "Local Businesses", hint: "Customer access, parking and trade" },
  { value: "Noise & Environment", hint: "Noise, dust and working hours" },
  { value: "Safety", hint: "Walkways, crossings and accessibility" },
  { value: "General Discussion", hint: "Anything else about the project" },
];

export const FORUM_LIMITS = { titleMin: 5, titleMax: 120, bodyMin: 10, bodyMax: 2000 } as const;
