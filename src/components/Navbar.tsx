"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe, Mail, Menu, Phone, X, type LucideIcon } from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";

/* ------------------------------------------------------------------ */
/* Banner                                                              */
/* ------------------------------------------------------------------ */

const CONTACTS: { href: string; label: string; icon: LucideIcon; external?: boolean }[] = [
  { href: "https://laluanmutiara.mymrt.com.my/", label: "Official Website", icon: Globe, external: true },
  { href: "tel:1800886782", label: "MRT Careline: 1800-88-6782", icon: Phone },
  { href: "mailto:feedback_pml@mymrt.com.my", label: "feedback_pml@mymrt.com.my", icon: Mail },
];

export function SampleBanner() {
  return (
    <div className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-xs md:px-6">
        {CONTACTS.map(({ href, label, icon: Icon, external }) => (
          <a
            key={href}
            href={href}
            {...(external && { target: "_blank", rel: "noopener noreferrer" })}
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {label}
          </a>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation data                                                     */
/* ------------------------------------------------------------------ */

type NavLink = { href: string; label: string };
type NavItem = NavLink & {
  authOnly?: boolean;
  publicOnly?: boolean;
  children?: NavLink[];
};

const NAV: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/announcements", label: "Announcements" },
  { href: "/schedule", label: "Schedule" },
  { href: "/map", label: "Map" },
  { href: "/forum", label: "Forum" },
  {
    href: "/complaints",
    label: "Complaints",
    authOnly: true,
    publicOnly: true,
    children: [
      { href: "/complaints", label: "Submit a complaint" },
      { href: "/my-complaints", label: "My complaints" },
    ],
  },
  { href: "/faq", label: "FAQ" },
];

const STAFF_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/schedules", label: "Schedules" },
  { href: "/admin/closures", label: "Road Closures" },
  { href: "/admin/forum", label: "Forum Moderation" },
  { href: "/admin/complaints", label: "Complaints" },
  { href: "/admin/users", label: "Users" },
];

const linkClass = (active: boolean) =>
  `inline-flex items-center rounded-md px-3 py-2 text-sm ${
    active ? "bg-teal/10 font-medium text-teal" : "text-muted-foreground hover:text-navy"
  }`;

/* ------------------------------------------------------------------ */
/* Dropdown (desktop)                                                  */
/* ------------------------------------------------------------------ */

function DropdownMenu({ item, active }: { item: NavItem; active: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        // Close only when focus leaves the whole menu.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <Link
        href={item.href}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-current={active ? "page" : undefined}
        className={`gap-1 ${linkClass(active)}`}
      >
        {item.label}
        <ChevronDown
          className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </Link>

      {open && (
        // pt-1 keeps the hover area continuous between the trigger and the menu.
        <div className="absolute left-0 top-full z-50 min-w-48 pt-1">
          <ul role="menu" className="rounded-lg border border-border bg-card p-1 shadow-md">
            {item.children?.map((child) => (
              <li key={child.href} role="none">
                <Link
                  href={child.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-navy"
                >
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

export default function Navbar() {
  const pathname = usePathname();
  const { currentUser, logout } = useAuth();

const isActive = (href: string) => {
  if (href === "/") {
    return pathname === "/";
  }

  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
};

  const isStaffUser = currentUser?.role === "staff" || currentUser?.role === "admin";
  const inConsole = isStaffUser && pathname.startsWith("/admin");

  const items = inConsole ? STAFF_NAV   : NAV.filter((item) => (!item.authOnly || currentUser) && !(item.publicOnly && isStaffUser));

  const mobileLinks: NavLink[] = [
    ...items.flatMap((item) => item.children ?? [item]),
    ...(isStaffUser
      ? [
          inConsole
            ? { href: "/", label: "View public site" }
            : { href: "/admin/complaints", label: "Staff console" },
        ]
      : []),
    ...(currentUser ? [{ href: "/profile", label: `My profile (${currentUser.name})` }] : []),
  ];
  const [openAt, setOpenAt] = useState<string | null>(null);
  const menuOpen = openAt === pathname;

  return (
    <header
      className={`sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85 ${
        inConsole ? "border-t-secondary" : ""
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6 md:py-4"
      >
        <Link href={inConsole ? "/admin" : "/"} className="flex items-center">
          <Image
            src="/images/logo.png"
            alt="Mutiara Line logo"
            width={150}
            height={60}
            priority
            className="h-16 w-auto"
          />
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {items.map((item) => {
            const active = item.children
              ? item.children.some((c) => isActive(c.href))
              : isActive(item.href);

            return (
              <li key={item.href} className="flex">
                {item.children ? (
                  <DropdownMenu item={item} active={active} />
                ) : (
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={linkClass(active)}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {currentUser ? (
            <>
              {isStaffUser && (
                inConsole ? (
                  <Link href="/" className="hidden text-sm font-medium text-navy hover:underline sm:inline">
                    View public site
                  </Link>
                ) : (
<Link 
  href="/admin" 
  className="hidden text-sm font-medium text-navy hover:underline sm:inline"
>
    Staff console
</Link>
                )
              )}
              {inConsole && (
                <span className="hidden rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white sm:inline">
                  {currentUser?.role === "admin" ? "Admin" : "Staff"}
                </span>
              )}
              <Link
                href="/profile"
                aria-current={isActive("/profile") ? "page" : undefined}
                className="hidden text-sm font-medium text-gray-700 hover:text-navy hover:underline sm:inline"
              >
                {currentUser.name}
              </Link>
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
              <Link href="/login" className="text-sm text-gray-700">
                Log in
              </Link>
              <Link href="/register" className="rounded-md bg-navy px-3 py-2 text-sm text-white">
                Register
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpenAt(menuOpen ? null : pathname)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="inline-flex size-10 items-center justify-center rounded-md border border-border text-foreground hover:bg-muted md:hidden"
          >
            {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full z-50 border-b border-border bg-card shadow-lg md:hidden">
          <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {mobileLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  onClick={() => setOpenAt(null)}
                  className={`flex w-full ${linkClass(isActive(link.href))}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}