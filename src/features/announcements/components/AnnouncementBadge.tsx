export function StatusBadge({ status }: { status: string }) {

  const styles: Record<string, string> = {
    Published:
      "bg-green-100 text-green-700",

    Draft:
      "bg-yellow-100 text-yellow-700",

    Archived:
      "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`rounded px-2 py-1 text-xs font-medium ${styles[status] ?? "bg-gray-100 text-gray-700"}`}
    >
      {status}
    </span>
  );
}