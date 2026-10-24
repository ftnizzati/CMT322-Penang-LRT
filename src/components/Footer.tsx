
"use client";

import next from "next";
import Link from "next/link";

const footerSections = [
  {
    title: "Information",
    links: [
      { href: "/announcements", label: "Announcements" },
      { href: "/schedule", label: "Construction schedule" },
      { href: "/map", label: "Interactive map" },
    ],
  },
  {
    title: "Community",
    links: [
      { href: "/forum", label: "Community forum" },
      { href: "/feedback", label: "Submit feedback" },
      { href: "/track-submissions", label: "Track submissions" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: { withNext: "/login", next }, label: "Log in" },
      { href: "/register", label: "Register" },
      { href: "/profile", label: "My profile" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 md:grid-cols-4 md:px-6">
        {/* Portal description */}
        <div className="flex flex-col gap-3">
          <Link
            href="/"
            className="font-bold text-primary"
          >
            Mutiara Line Community Portal
          </Link>

          <p className="text-sm leading-6 text-muted-foreground">
            A prototype platform for construction information and
            community feedback for the Penang LRT Mutiara Line.
          </p>
        </div>

        {/* Footer navigation sections */}
        {footerSections.map((section) => (
          <div key={section.title} className="flex flex-col gap-3">
            <h3 className="font-semibold text-foreground">
              {section.title}
            </h3>

            <nav className="flex flex-col gap-2">
              {section.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </div>
    </footer>
  );
}
