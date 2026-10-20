"use client";
import { Globe, Mail, Phone } from 'lucide-react'

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SampleBanner() {
  return (
    <div className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 text-xs md:px-6">
        {/* Official contact information */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href="https://laluanmutiara.mymrt.com.my/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <Globe className="size-3.5" aria-hidden="true" />
            Official Website
          </a>

          <a
            href="tel:1800886782"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <Phone className="size-3.5" aria-hidden="true" />
            MRT Careline: 1800-88-6782
          </a>

          <a
            href="mailto:feedback_pml@mymrt.com.my"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <Mail className="size-3.5" aria-hidden="true" />
            feedback_pml@mymrt.com.my
          </a>
        </div>
      </div>
    </div>
  );
}

const links = [
  { href: "/", label: "Home" },
  { href: "/announcements", label: "Announcements" },
  { href: "/schedule", label: "Schedule" },
  { href: "/map", label: "Map" },
  { href: "/forum", label: "Forum" },
  { href: "/feedback", label: "Feedback" },
  { href: "/faq", label: "FAQ" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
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