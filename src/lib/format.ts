const TIME_ZONE = "Asia/Kuala_Lumpur";


function zoneFor(iso: string) {
  return iso.length === 10 ? "UTC" : TIME_ZONE;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: zoneFor(iso),
  });
}

export function formatRange(start: string, end: string) {
  const s = new Date(start).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: zoneFor(start),
  });
  return `${s} to ${formatDate(end)}`;
}

/** Today's date in Penang as "YYYY-MM-DD". */
export function todayMY() {
  return new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

/** Whole days from today (Penang) to a "YYYY-MM-DD" date. Negative = in the past. */
export function daysFromToday(date: string) {
  const ms = Date.parse(date) - Date.parse(todayMY());
  return Math.round(ms / 86_400_000);
}

/** "today", "tomorrow" or "in 5 days" */
export function inDays(n: number) {
  if (n <= 0) return "today";
  if (n === 1) return "tomorrow";
  return `in ${n} days`;
}

export function formatDayMonth(iso: string) {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString("en-GB", { day: "2-digit", timeZone: TIME_ZONE }),
    month: d.toLocaleDateString("en-GB", { month: "short", timeZone: TIME_ZONE }),
  };
}