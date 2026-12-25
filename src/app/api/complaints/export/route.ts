// Downloads all complaints as a CSV file (project team only).
import { canManageComplaints, complaintInclude, toFeedback } from "@/features/feedback/serverData";
import { db } from "@/lib/server/db";
import { getSessionUser } from "@/lib/server/session";

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Kuala_Lumpur" });

/** Quotes a value, and stops spreadsheet programs from running it as a formula. */
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user || !canManageComplaints(user)) return new Response("Not allowed", { status: 403 });

  const [rows, people] = await Promise.all([
    db.complaint.findMany({ include: complaintInclude, orderBy: { submittedAt: "desc" } }),
    db.user.findMany({ select: { id: true, name: true } }),
  ]);
  const header = ["Reference", "Title", "Category", "Location", "Status", "Submitted by", "Submitted at", "Incident date", "Assigned to", "Description"];
  const lines = rows.map(toFeedback).map((c) => [
    c.ref,
    c.title,
    c.category,
    c.location,
    c.status,
    c.userName,
    when(c.submittedAt),
    c.incidentDate,
    people.find((p) => p.id === c.assignedTo)?.name ?? "",
    c.description,
  ]);
  const csv = [header, ...lines].map((line) => line.map(cell).join(",")).join("\r\n");

  // The BOM at the start makes Excel read the file as UTF-8.
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="complaints.csv"',
      "Cache-Control": "no-store",
    },
  });
}
