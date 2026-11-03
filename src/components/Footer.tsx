
"use client";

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
      { href: "/complaints", label: "Submit complaint" },
      { href: "/my-complaints", label: "Track complaints" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Register" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-6 md:py-10">

        {/* Main Footer */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4 md:gap-10">

          {/* Portal Description */}
          <div className="col-span-2 flex flex-col gap-2 md:col-span-1">
            <Link
              href="/"
              className="text-base font-bold text-primary"
            >
              Mutiara Line Community Portal
            </Link>

            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              Your community platform for construction updates,
              public information and feedback on the Penang LRT
              Mutiara Line.
            </p>
          </div>

          {/* Navigation Sections */}
          {footerSections.map((section) => (
            <div
              key={section.title}
              className={
                section.title === "Account"
                  ? "col-span-2 md:col-span-1"
                  : "col-span-1"
              }
            >
              <h3 className="mb-3 text-sm font-semibold text-foreground">
                {section.title}
              </h3>

              <nav
                className={
                  section.title === "Account"
                    ? "flex flex-row gap-5 md:flex-col md:gap-2"
                    : "flex flex-col gap-2"
                }
              >
                {section.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="w-fit text-xs text-muted-foreground transition-colors hover:text-primary md:text-sm"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}
        </div>

        {/* Bottom Footer */}
        <div className="mt-8 border-t border-border pt-4">
          <p className="text-center text-[11px] text-muted-foreground md:text-center">
            © {new Date().getFullYear()} Mutiara Line Community Portal.
            {" "}A community information platform.
          </p>
        </div>

      </div>
    </footer>
  );
}
