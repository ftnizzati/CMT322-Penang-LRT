import { db } from "@/lib/server/db";
import { DIRECTORY, EMERGENCY_NUMBERS, FAQS, type DirectoryEntry, type Faq, type FaqCategory, type Tone } from "./data";

export type EmergencyNumber = { id: string; label: string; number: string; note: string };

export type FaqContent = {
  faqs: Faq[];
  directory: DirectoryEntry[];
  emergency: EmergencyNumber[];
  /** "database" when the page shows what is saved in the database, "built-in" when it fell back to data.ts */
  source: "database" | "built-in";
};

const TONES: Tone[] = ["primary", "secondary", "warn", "success"];

/**
 * FAQs, contact directory and emergency numbers for the FAQ page.
 * Each list comes from the database; if a list is empty (not seeded yet) or the database cannot be
 * reached, the built-in copy in data.ts is used instead, so the page always works.
 */
export async function getFaqContent(): Promise<FaqContent> {
  try {
    const [faqs, contacts, numbers] = await Promise.all([
      db.faq.findMany({ orderBy: [{ sortOrder: "asc" }, { updatedAt: "asc" }] }),
      db.directoryContact.findMany({ orderBy: { sortOrder: "asc" } }),
      db.emergencyNumber.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);

    return {
      faqs: faqs.length
        ? faqs.map((f) => ({
            id: f.id,
            category: f.category as FaqCategory,
            question: f.question,
            answer: f.answer,
            keywords: f.keywords,
            link: f.linkHref ? { href: f.linkHref, label: f.linkLabel || "Learn more" } : undefined,
          }))
        : FAQS,
      directory: contacts.length
        ? contacts.map((c) => ({
            id: c.id,
            name: c.name,
            focus: c.focus,
            tone: (TONES.includes(c.tone as Tone) ? c.tone : "primary") as Tone,
            person: c.person ?? undefined,
            phone: c.phone ?? undefined,
            email: c.email ?? undefined,
            website: c.website ?? undefined,
            hours: c.hours,
            sample: c.sample,
          }))
        : DIRECTORY,
      emergency: numbers.length ? numbers.map((n) => ({ id: n.id, label: n.label, number: n.number, note: n.note })) : EMERGENCY_NUMBERS,
      source: faqs.length || contacts.length || numbers.length ? "database" : "built-in",
    };
  } catch (error) {
    console.error("Could not load the FAQ content from the database; using the built-in copy.", error);
    return { faqs: FAQS, directory: DIRECTORY, emergency: EMERGENCY_NUMBERS, source: "built-in" };
  }
}
