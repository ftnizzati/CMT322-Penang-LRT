import Link from "next/link";

export default function Hero() {
  return (
    <section className="rounded-xl border bg-white p-8">
      <h1 className="text-3xl font-bold text-navy">Check closures. Find detours.</h1>
      <p className="mt-2 text-gray-600">Tell us what is affecting you.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/map" className="rounded-md bg-navy px-4 py-2 text-white">Open map</Link>
        <Link href="/feedback" className="rounded-md bg-teal px-4 py-2 text-white">Submit feedback</Link>
      </div>
    </section>
  );
}