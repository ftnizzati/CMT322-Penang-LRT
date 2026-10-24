import RequireAuth from "@/features/auth/components/RequireAuth";

export default function Page() {
  return (
    <RequireAuth>
      <h1 className="text-2xl font-bold text-navy">Feedback (coming soon)</h1>
    </RequireAuth>
  );
}