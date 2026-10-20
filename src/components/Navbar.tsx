"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/announcements", label: "Announcements" },
  { href: "/schedule", label: "Schedule" },
  { href: "/map", label: "Map" },
  { href: "/forum", label: "Forum" },
  { href: "/feedback", label: "Feedback" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-bold text-navy">
          Mutiara Line
        </Link>

        <ul className="hidden gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-md px-3 py-2 text-sm ${
                  pathname === l.href
                    ? "bg-teal/10 font-medium text-teal"
                    : "text-gray-600 hover:text-navy"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link href="/login" className="text-sm text-gray-700">Log in</Link>
          <Link href="/register" className="rounded-md bg-navy px-3 py-2 text-sm text-white">
            Register
          </Link>
        </div>
      </nav>
    </header>
  );
}