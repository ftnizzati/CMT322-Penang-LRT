"use client";
import { Globe, Mail, Phone } from 'lucide-react'

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import Image from "next/image";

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
  { href: "/feedback", label: "Complaints" },
  { href: "/faq", label: "FAQ" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { currentUser, logout } = useAuth();

  // Highlight the section on nested routes too (e.g. /announcements/an1).
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`) || (href === "/feedback" && pathname.startsWith("/my-feedback"));

  const linkClass = (href: string) =>
    `rounded-md px-3 py-2 text-sm ${
      isActive(href)
        ? "bg-teal/10 font-medium text-teal"
        : "text-muted-foreground hover:text-navy"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6 md:py-4"
      >
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-navy"
        >
          <img
            src="/images/logo.png"
            alt="Mutiara Line logo"
            width={150}
            height={60}
            className="h-16 w-auto"
          />
        </Link>

        <ul className="hidden gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={linkClass(l.href)}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {currentUser ? (
            <>
              <Link
                href={currentUser.role === "community" ? "/my-feedback" : "/admin/complaints"}
                className="hidden text-sm font-medium text-navy hover:underline sm:inline"
              >
                {currentUser.role === "community" ? "My complaints" : "Staff console"}
              </Link>
              <span className="hidden text-sm text-gray-700 sm:inline">{currentUser.name}</span>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-border px-3 py-2 text-sm text-gray-700 hover:bg-muted"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-gray-700">Log in</Link>
              <Link href="/register" className="rounded-md bg-navy px-3 py-2 text-sm text-white">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Phones: the desktop list is hidden, so show the same links as a scrollable row. */}
      <div className="mx-auto max-w-7xl overflow-x-auto px-4 pb-2 md:hidden">
        <ul className="flex gap-1 whitespace-nowrap">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={linkClass(l.href)}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
