"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bot,
  Building2,
  CalendarDays,
  ClipboardCheck,
  HeartPulse,
  Home,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  Settings,
  Stethoscope,
  Sun,
  Users,
  WalletCards,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";

type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
};

function navigationForRole(role?: string): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Admin Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Doctor Approvals", href: "/dashboard/admin#approvals", icon: ClipboardCheck },
      { label: "User & Role Directory", href: "/dashboard/admin#users", icon: Users },
      { label: "Departments", href: "/dashboard/admin#departments", icon: Building2 },
    ];
  }
  if (role === "operator") {
    return [
      { label: "Analytics & Earnings", href: "/dashboard/operator", icon: WalletCards },
      { label: "Schedule & Slots", href: "/dashboard/operator#slots", icon: CalendarDays },
      { label: "My Patients Queue", href: "/dashboard/operator#queue", icon: Users },
      { label: "Credentials & Docs", href: "/dashboard/operator#profile", icon: Stethoscope },
    ];
  }
  return [
    { label: "Overview", href: "/dashboard/patient", icon: LayoutDashboard },
    { label: "My Appointments", href: "/appointments", icon: CalendarDays },
    { label: "Saved Specialists", href: "/doctors?saved=1", icon: HeartPulse },
  ];
}

const quickNavigation: NavItem[] = [
  { label: "Back to Home", href: "/", icon: Home },
  { label: "Find Specialists", href: "/doctors", icon: Search },
  { label: "AI Health Assistant", href: "/ai-assistant", icon: Bot },
  { label: "Profile Settings", href: "/profile", icon: Settings },
];

function isActive(pathname: string, search: string, hash: string, href: string) {
  const [pathAndQuery, targetHash] = href.split("#");
  const [path, query] = pathAndQuery.split("?");
  if (pathname !== path) return false;
  if (targetHash) return hash === `#${targetHash}`;
  if (query) {
    const [key, value] = query.split("=");
    return new URLSearchParams(search).get(key) === value;
  }
  return !hash;
}

function Brand() {
  return (
    <Link href="/" className="group flex items-center gap-3">
      <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl border border-amber-900/15 bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-amber-300 shadow-[0_6px_18px_rgba(30,27,75,0.22)]">
        <svg aria-hidden="true" className="size-5 animate-heartbeat-throb" fill="none" viewBox="0 0 24 24">
          <path d="M12 20.2s-6.8-4.3-8.7-8.4C1.8 8.6 3.9 5.2 7.3 5.2c1.9 0 3.6 1 4.7 2.5 1.1-1.5 2.8-2.5 4.7-2.5 3.4 0 5.5 3.4 4 6.6-1.9 4.1-8.7 8.4-8.7 8.4Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
          <path className="animate-ecg-wave text-teal-300 dark:text-amber-200" d="M5.5 12h3l1.1-2.4 2 4.8 1.7-3.4 1.1 1h4.1" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
      </span>
      <span className="font-serif text-xl font-bold tracking-tight text-[#1e1b4b] dark:text-amber-300">CareSync</span>
    </Link>
  );
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [location, setLocation] = useState({ hash: "", search: "" });
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    const stored = window.localStorage.getItem("caresync-theme");
    return stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  });

  useEffect(() => {
    const updateLocation = () => setLocation({ hash: window.location.hash, search: window.location.search });
    const frame = window.requestAnimationFrame(updateLocation);
    window.addEventListener("hashchange", updateLocation);
    window.addEventListener("popstate", updateLocation);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", updateLocation);
      window.removeEventListener("popstate", updateLocation);
    };
  }, [pathname]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    window.localStorage.setItem("caresync-theme", next);
  };

  const primary = navigationForRole(user?.role);
  const roleLabel = user?.role === "admin" ? "ADMIN" : user?.role === "operator" ? "SPECIALIST" : "PATIENT";

  const navLink = (item: NavItem) => {
    const active = isActive(pathname, location.search, location.hash, item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`group flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-300 ${
          active
            ? "bg-[#1e1b4b] font-semibold text-amber-200 shadow-sm dark:bg-amber-400 dark:text-slate-950"
            : "text-slate-600 hover:translate-x-1 hover:bg-amber-50 hover:text-[#1e1b4b] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-300"
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-[#faf9f6] dark:bg-[#060812]">
      <aside className="hidden lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:flex lg:flex-col lg:justify-between lg:border-r lg:border-amber-900/12 lg:bg-white/95 lg:p-4 dark:lg:bg-[#0d1428]/95">
        <div className="min-h-0">
          <div className="border-b border-amber-900/10 pb-4 dark:border-amber-400/15"><Brand /></div>
          <nav aria-label="Workspace navigation" className="mt-5 space-y-1">{primary.map(navLink)}</nav>
          <div className="my-4 h-px bg-slate-200 dark:bg-slate-700" />
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Quick Navigation</p>
          <nav aria-label="Quick navigation" className="mt-2 space-y-1">{quickNavigation.map(navLink)}</nav>
        </div>
        <button type="button" onClick={() => void signOut()} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </aside>

      <nav aria-label="Workspace navigation" className="fixed inset-x-0 top-0 z-50 flex gap-2 overflow-x-auto border-b border-amber-900/10 bg-white/95 px-3 py-2 backdrop-blur lg:hidden dark:border-amber-400/20 dark:bg-[#0d1428]/95">
        {[...primary, ...quickNavigation].map(navLink)}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col pt-14 lg:pt-0">
        <header className="h-14 shrink-0 border-b border-amber-900/10 bg-white/80 px-4 backdrop-blur sm:px-6 dark:bg-[#0d1428]/80">
          <div className="flex h-full items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#1e1b4b] text-sm font-bold text-amber-200 dark:bg-amber-400 dark:text-slate-950">
                {(user?.name?.trim()[0] ?? "U").toUpperCase()}
              </span>
              <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.name ?? "CareSync User"}</span>
              <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-bold text-amber-900 dark:text-amber-300">{roleLabel}</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} className="grid size-10 place-items-center rounded-full border border-slate-200 text-slate-700 hover:bg-amber-50 dark:border-slate-700 dark:text-amber-300">
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link href="/" className="hidden min-h-10 items-center rounded-xl border border-amber-900/15 px-3 text-sm font-semibold text-[#1e1b4b] hover:bg-amber-50 sm:flex dark:border-amber-400/20 dark:text-amber-300">View Public Site ↗</Link>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
