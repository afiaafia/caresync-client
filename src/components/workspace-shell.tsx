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

function isActive(pathname: string, href: string, hash: string) {
  const [path, targetHash] = href.split("#");
  if (pathname !== path) return false;
  if (targetHash) return hash === `#${targetHash}`;
  return !hash;
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, [pathname]);

  const primary = navigationForRole(user?.role);

  const navLink = (item: NavItem) => {
    const active = isActive(pathname, item.href, hash);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`group flex min-h-11 shrink-0 items-center gap-2.5 rounded-full px-3.5 py-2.5 text-sm transition-all duration-300 lg:w-full lg:rounded-xl ${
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
    <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-1 pt-0 mt-0 [&>*:first-child]:!mt-0 [&>*:first-child]:!pt-0 flex-col gap-6 overflow-x-hidden px-3 py-6 sm:px-6 lg:flex-row lg:items-stretch lg:py-8">
      <nav aria-label="Workspace navigation" className="rounded-[1.75rem] border border-amber-900/12 bg-white/95 p-3.5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] backdrop-blur-xl lg:sticky lg:top-28 mt-0 lg:min-h-[calc(100vh-9rem)] lg:w-64 lg:shrink-0 lg:p-5 dark:border-amber-400/20 dark:bg-[#0d1428]/95">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto pb-1 lg:max-h-[calc(100vh-5rem)] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0">
          <div className="hidden lg:block border-b border-amber-900/10 pb-4 dark:border-amber-400/15"><Link href="/" className="flex items-center gap-2.5"><span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-xs font-bold text-amber-300">C</span><span className="font-serif text-lg font-bold text-[#1e1b4b] dark:text-amber-300">CareSync</span></Link>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-600">Workspace</p>
            <p className="mt-1 text-lg font-semibold text-[#1e1b4b] dark:text-amber-300">{user?.name ?? "CareSync"}</p><span className="mt-1 inline-block rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">{user?.role === "operator" ? "Doctor" : user?.role === "admin" ? "Admin" : "Patient"}</span></div>
          <div className="flex gap-2 lg:mt-5 lg:flex-col">{primary.map(navLink)}</div>
          <div className="mx-1 h-px w-px shrink-0 bg-slate-200 lg:mx-0 lg:my-3 lg:h-px lg:w-full dark:bg-slate-700" />
          <p className="hidden px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 lg:block">Quick Navigation</p>
          <div className="flex gap-2 lg:mt-1 lg:flex-col">{quickNavigation.map(navLink)}</div>
        <button type="button" onClick={() => void signOut()} className="mt-auto hidden w-full items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 lg:flex dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">Sign Out</button></div>
      </nav>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
