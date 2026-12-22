"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bot,
  Building2,
  CalendarDays,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";

type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
};

const quickNavigation: NavItem[] = [
  { label: "Find Specialists", href: "/doctors", icon: Search },
  { label: "AI Health Assistant", href: "/ai-assistant", icon: Bot },
  { label: "Profile Settings", href: "/profile", icon: Settings },
  { label: "View Public Site ↗", href: "/", icon: HeartPulse },
];

function navigationForRole(role?: string): NavItem[] {
  if (role === "operator") {
    return [
      { label: "Specialist Console", href: "/dashboard/operator", icon: LayoutDashboard },
      { label: "Appointments & Queue", href: "/dashboard/operator#queue", icon: CalendarDays },
      { label: "Availability Slots", href: "/dashboard/operator#slots", icon: Stethoscope },
    ];
  }
  if (role === "admin") {
    return [
      { label: "Admin Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Doctor Approvals", href: "/dashboard/admin#approvals", icon: Stethoscope },
      { label: "User & Role Directory", href: "/dashboard/admin#users", icon: Users },
      { label: "Departments", href: "/dashboard/admin#departments", icon: Building2 },
    ];
  }
  return [
    { label: "Overview", href: "/dashboard/patient", icon: LayoutDashboard },
    { label: "My Appointments", href: "/appointments", icon: CalendarDays },
    { label: "Saved Specialists", href: "/doctors?saved=1", icon: HeartPulse },
  ];
}

function isActive(pathname: string, href: string, hash: string, search: string) {
  const [pathAndQuery, targetHash] = href.split("#");
  const [path, query] = pathAndQuery.split("?");
  if (pathname !== path) return false;
  if (targetHash) return hash === `#${targetHash}`;
  if (query) {
    const [key, value] = query.split("=");
    return new URLSearchParams(search).get(key) === value;
  }
  return !hash && !(pathname === "/doctors" && new URLSearchParams(search).get("saved") === "1");
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [hash, setHash] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const updateLocation = () => {
      setHash(window.location.hash);
      setSearch(window.location.search);
    };
    updateLocation();
    window.addEventListener("popstate", updateLocation);
    window.addEventListener("hashchange", updateLocation);
    return () => {
      window.removeEventListener("popstate", updateLocation);
      window.removeEventListener("hashchange", updateLocation);
    };
  }, [pathname]);

  const primary = navigationForRole(user?.role);

  const navLink = (item: NavItem) => {
    const active = isActive(pathname, item.href, hash, search);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`group flex min-h-10 shrink-0 items-center gap-2.5 rounded-full px-3.5 py-2 text-sm transition-all duration-300 lg:w-full lg:rounded-xl ${
          active
            ? "bg-[#1e1b4b] font-semibold text-amber-200 shadow-sm dark:bg-amber-400 dark:text-slate-950"
            : "text-slate-600 hover:translate-x-1 hover:bg-amber-50 hover:text-[#1e1b4b] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-300"
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap lg:whitespace-normal">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-1 flex-col gap-6 overflow-x-hidden px-3 py-8 sm:px-6 lg:flex-row lg:items-start">
      <nav style={{ marginTop: "-28px" }} aria-label="Workspace navigation" className="h-fit self-start rounded-[1.75rem] border border-amber-900/12 bg-white/95 p-3.5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] backdrop-blur-xl lg:sticky lg:top-24 lg:w-64 lg:shrink-0 lg:p-5 dark:border-amber-400/20 dark:bg-[#0d1428]/95">
        <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          <div className="hidden border-b border-amber-900/10 pb-4 lg:block dark:border-amber-400/15">
            <Link href="/" className="group flex items-center gap-2.5">
              <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl border border-amber-900/15 bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-amber-300 shadow-[0_6px_18px_rgba(30,27,75,0.22)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(217,119,6,0.35)] dark:border-amber-400/25 dark:from-[#12182d] dark:to-[#1e2645]">
                <svg aria-hidden="true" className="size-4.5 animate-heartbeat-throb" fill="none" viewBox="0 0 24 24">
                  <path d="M12 20.2s-6.8-4.3-8.7-8.4C1.8 8.6 3.9 5.2 7.3 5.2c1.9 0 3.6 1 4.7 2.5 1.1-1.5 2.8-2.5 4.7-2.5 3.4 0 5.5 3.4 4 6.6-1.9 4.1-8.7 8.4-8.7 8.4Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
                  <path className="animate-ecg-wave text-teal-300 dark:text-amber-200" d="M5.5 12h3l1.1-2.4 2 4.8 1.7-3.4 1.1 1h4.1" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
                </svg>
              </span>
              <span className="font-serif text-lg font-bold tracking-tight text-[#1e1b4b] dark:text-amber-300">CareSync</span>
            </Link>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-600">Workspace</p>
            <p className="mt-0.5 truncate text-base font-semibold text-[#1e1b4b] dark:text-white">{user?.name ?? "CareSync"}</p>
            <span className="mt-1 inline-block rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
              {user?.role === "operator" ? "Doctor" : user?.role === "admin" ? "Admin" : "Patient"}
            </span>
          </div>
          <div className="flex gap-2 lg:mt-4 lg:flex-col">{primary.map(navLink)}</div>
          <div className="mx-1 h-px w-px shrink-0 bg-slate-200 lg:mx-0 lg:my-3 lg:h-px lg:w-full dark:bg-slate-700" />
          <p className="hidden px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 lg:block">Quick Navigation</p>
          <div className="flex gap-2 lg:mt-1 lg:flex-col">{quickNavigation.map(navLink)}</div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-3 hidden w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 lg:flex dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </nav>
      <main className="min-w-0 flex-1 [&>*:first-child]:!mt-0 [&>*:first-child]:!pt-0">{children}</main>
    </div>
  );
}
