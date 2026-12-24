"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Bot, Building2, CalendarDays, HeartPulse, Home, LayoutDashboard, LogOut, Search, Settings, Stethoscope, Users } from "lucide-react";
import { useAuth } from "@/context/auth-context";

type NavItem = { label: string; href: string; icon: typeof LayoutDashboard };

const quickNavigation: NavItem[] = [
  { label: "Back to Home", href: "/", icon: Home },
  { label: "Find Specialists", href: "/doctors", icon: Search },
  { label: "AI Health Assistant", href: "/ai-assistant", icon: Bot },
  { label: "Profile Settings", href: "/profile", icon: Settings },
];

function navigationForRole(role?: string): NavItem[] {
  if (role === "operator") {
    return [
      { label: "Analytics & Earnings", href: "/dashboard/operator", icon: LayoutDashboard },
      { label: "Schedule & Slots", href: "/dashboard/operator#slots", icon: CalendarDays },
      { label: "My Patients Queue", href: "/dashboard/operator#queue", icon: Users },
      { label: "Credentials & Docs", href: "/dashboard/operator#credentials", icon: Stethoscope },
    ];
  }
  if (role === "admin") {
    return [
      { label: "Analytics", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "All Users", href: "/dashboard/admin#users", icon: Users },
      { label: "Doctor Verification", href: "/dashboard/admin#approvals", icon: Stethoscope },
      { label: "Departments", href: "/dashboard/admin#departments", icon: Building2 },
      { label: "All Bookings", href: "/dashboard/admin#bookings", icon: CalendarDays },
      { label: "Transaction Audit", href: "/dashboard/admin#transactions", icon: HeartPulse },
    ];
  },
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

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [pathname]);

  const primary = navigationForRole(user?.role);
  const isActive = (href: string) => {
    const [p, h] = href.split("#");
    return pathname === p && (h ? hash === `#${h}` : !hash);
  };

  const navLink = (item: NavItem) => {
    const active = isActive(item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => {
          const targetHash = item.href.split("#")[1];
          setHash(targetHash ? `#${targetHash}` : "");
          window.setTimeout(() => {
            window.dispatchEvent(new HashChangeEvent("hashchange"));
          }, 0);
        }}
        className={`flex min-h-9 shrink-0 items-center gap-2.5 rounded-full px-3 py-2 text-[13px] transition-all duration-300 lg:w-full lg:rounded-xl ${active ? "bg-[#1e1b4b] font-semibold text-amber-200 shadow-sm dark:bg-amber-400 dark:text-slate-950" : "text-slate-600 hover:translate-x-1 hover:bg-amber-50 hover:text-[#1e1b4b] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-300"}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap lg:whitespace-normal">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-1 flex-col gap-6 px-3 py-6 sm:px-6 lg:flex-row lg:items-start lg:py-8">
      <nav aria-label="Workspace navigation" className="h-fit self-start rounded-[1.75rem] border border-amber-900/12 bg-white/95 p-3.5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] backdrop-blur-xl lg:sticky lg:top-24 lg:w-64 lg:shrink-0 lg:p-5 dark:border-amber-400/20 dark:bg-[#0d1428]/95">
        <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          <div className="hidden border-b border-amber-900/10 pb-3.5 lg:block dark:border-amber-400/15">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-600">Workspace</p>
            <p className="mt-0.5 truncate text-base font-semibold text-[#1e1b4b] dark:text-white">{user?.name ?? "CareSync"}</p>
            <span className="mt-1 inline-block rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">{user?.role === "operator" ? "Doctor" : user?.role === "admin" ? "Admin" : "Patient"}</span>
          </div>
          <p className="hidden px-3 pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 lg:block">Dashboard</p>
          {primary.length > 0 && (
            <div className="flex gap-1.5 lg:mt-1 lg:space-y-0.5 lg:flex-col">{primary.slice(0, user?.role === "operator" ? 1 : primary.length).map(navLink)}</div>
          )}
          {user?.role === "operator" && (
            <>
              <p className="hidden px-3 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 lg:block">Specialist Management</p>
              <div className="flex gap-1.5 lg:mt-1 lg:space-y-0.5 lg:flex-col">{primary.slice(1).map(navLink)}</div>
            </>
          )}
          {user?.role === "admin" && (
            <p className="hidden px-3 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 lg:block">Administration</p>
          )}
          {user?.role !== "operator" && user?.role !== "admin" && (
            <p className="hidden px-3 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 lg:block">Patient Portal</p>
          )}
          {user?.role !== "operator" && user?.role !== "admin" && (
            <div className="flex gap-1.5 lg:mt-1 lg:space-y-0.5 lg:flex-col">{primary.slice(1).map(navLink)}</div>
          )}
          {user?.role === "admin" && (
            <div className="flex gap-1.5 lg:mt-1 lg:space-y-0.5 lg:flex-col">{primary.slice(1).map(navLink)}</div>
          )}
          <div className="mx-1 h-px w-px shrink-0 bg-slate-200 lg:mx-0 lg:my-2 lg:h-px lg:w-full dark:bg-slate-700" />
          <p className="hidden px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 lg:block">Quick Navigation</p>
          <div className="flex gap-2 lg:mt-1 lg:space-y-0.5 lg:flex-col">{quickNavigation.map(navLink)}</div>
          <button type="button" onClick={() => void signOut()} className="mt-3 hidden w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 lg:flex dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </nav>
      <main className="min-w-0 flex-1 [&>*:first-child]:!mt-0 [&>*:first-child]:!pt-0">{children}</main>
    </div>
  );
}
