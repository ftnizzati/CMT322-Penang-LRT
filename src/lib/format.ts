export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatRange(start: string, end: string) {
  const s = new Date(start).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return `${s} to ${formatDate(end)}`;
}