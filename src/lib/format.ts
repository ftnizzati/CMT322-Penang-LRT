const TIME_ZONE = "Asia/Kuala_Lumpur";

// Date-only strings ("2026-10-16") are calendar dates, so they are shown as-is.
// Full timestamps are shown in Penang time. Pinning the zone keeps server and
// browser output identical, which avoids hydration mismatches.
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
