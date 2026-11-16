type AnnouncementStatus = "Published" | "Draft" | "Archived";

export function StatusBadge({ status }: { status: AnnouncementStatus }) {
  const styles: Record<AnnouncementStatus, string> = {
    Published:
      "bg-green-100 text-green-700",

    Draft:
      "bg-yellow-100 text-yellow-700",

    Archived:
      "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`rounded px-2 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}