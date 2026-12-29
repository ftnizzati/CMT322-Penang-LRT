"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe, LogOut, Mail, Menu, Phone, UserRound, X, type LucideIcon } from "lucide-react";
import { useAuth, type SessionUser } from "@/features/auth/AuthContext";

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
  { href: "/admin/map", label: "Map" },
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
/* User menu (avatar + dropdown)                                       */
/* ------------------------------------------------------------------ */

function getInitials(name: string) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return letters || "?";
}

function Avatar({ name, className }: { name: string; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}

const menuItemClass =
  "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

function UserMenu({ user, onLogout, onOpen }: { user: SessionUser; onLogout: () => void; onOpen: () => void }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // Close on outside click and on Escape (returning focus to the trigger).
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  // Arrow keys / Home / End move between items; Tab leaves and closes the menu.
  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      list[(index + 1) % list.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      list[(index - 1 + list.length) % list.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      list[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      list[list.length - 1]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  function onTriggerKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      onOpen();
      setOpen(true);
      requestAnimationFrame(() => items()[0]?.focus());
    }
  }

  return (
    <div ref={wrapper} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => {
          if (!open) onOpen();
          setOpen(!open);
        }}
        onKeyDown={onTriggerKeyDown}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="user-menu"
        aria-label={`Account menu for ${user.name}`}
        className="flex items-center gap-1 rounded-full p-0.5 pr-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar name={user.name} className="size-9 text-sm" />
        <ChevronDown
          className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id="user-menu"
          ref={menu}
          role="menu"
          aria-label="Account"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-1.5 shadow-lg"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar name={user.name} className="size-10 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div role="separator" className="my-1 h-px bg-border" />

          <Link href="/profile" role="menuitem" onClick={() => setOpen(false)} className={menuItemClass}>
            <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
            My Profile
          </Link>

          <div role="separator" className="my-1 h-px bg-border" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className={`${menuItemClass} text-destructive`}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </button>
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

        <ul
          className={`hidden items-center gap-1 md:flex ${
            // Scrolls only in the console: scrolling would cut off the Complaints dropdown.
            inConsole ? "max-w-[52vw] shrink overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : ""
          }`}
        >
          {items.map((item) => {
            const active = item.children
              ? item.children.some((c) => isActive(c.href))
              : isActive(item.href);

            return (
              <li key={item.href} className="flex shrink-0">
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
              {/* Only one menu is open at a time on small screens. */}
              <UserMenu user={currentUser} onLogout={logout} onOpen={() => setOpenAt(null)} />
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
        <div id="mobile-menu" className="absolute inset-x-0 top-full z-40 border-b border-border bg-card shadow-lg md:hidden">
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