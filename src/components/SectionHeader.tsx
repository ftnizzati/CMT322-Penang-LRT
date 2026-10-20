import Link from "next/link";

export default function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-lg font-semibold text-navy">{title}</h2>
      <Link href={href} className="text-sm font-medium text-teal">View all</Link>
    </div>
  );
}