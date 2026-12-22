"use client";

import React from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Calendar, ChevronDown, LayoutDashboard, LogOut, Moon, Sun, UserCog } from "lucide-react";

import { Avatar } from "@/components/avatar";
import { useAuth } from "@/context/auth-context";
import { getApiErrorMessage } from "@/lib/auth-api";
import { useToast } from "@/components/toast-provider";

const roleLabels = {
  user: "Patient",
  operator: "Doctor",
  admin: "Admin",
} as const;

const dashboardPaths = {
  user: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const;

const navItems = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/doctors" },
  { label: "Departments", href: "/#departments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
];

const subscribeToHash = (callback: () => void) => {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
};

const getHash = () => window.location.hash;
const getHashServerSnapshot = () => "";

export function SiteHeader() {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const isWorkspaceRoute = Boolean(pathname && (pathname.startsWith("/dashboard") || pathname.startsWith("/appointments") || pathname.startsWith("/profile")));
  const { notify } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpenForPath, setMobileMenuOpenForPath] = useState<string | null>(null);
  const accountMenuRef = React.useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = React.useRef<HTMLElement | null>(null);
  const isHydrated = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const [navStatus, setNavStatus] = React.useState<{ emoji: string; text: string } | null>(null);
  const [presenceState, setPresenceState] = React.useState<"online" | "away" | "offline">("online");

  React.useEffect(() => {
    const updatePresence = () => {
      if (!user) {
        setPresenceState("offline");
        return;
      }
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setPresenceState("offline");
        return;
      }
      if (typeof document !== "undefined" && document.hidden) {
        setPresenceState("away");
        return;
      }
      setPresenceState("online");
    };
    updatePresence();
    window.addEventListener("online", updatePresence);
    window.addEventListener("offline", updatePresence);
    document.addEventListener("visibilitychange", updatePresence);
    return () => {
      window.removeEventListener("online", updatePresence);
      window.removeEventListener("offline", updatePresence);
      document.removeEventListener("visibilitychange", updatePresence);
    };
  }, [user]);
  React.useEffect(() => {
    const sync = () => {
      try {
        const raw = window.localStorage.getItem("caresync-profile-thought");
        if (raw) {
          const p = JSON.parse(raw);
          if (p && (p.text || p.emoji)) { setNavStatus({ emoji: p.emoji || "🩺", text: p.text || "" }); return; }
        }
      } catch {}
      setNavStatus(null);
    };
    sync();
    const id = window.setInterval(sync, 2000);
    return () => window.clearInterval(id);
  }, []);
  const [signingOut, setSigningOut] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const mobileMenuOpen = mobileMenuOpenForPath === pathname;
  const hash = useSyncExternalStore(subscribeToHash, getHash, getHashServerSnapshot);

  const isNavItemActive = (href: string) => {
    if (href === "/") return pathname === "/" && (!hash || hash === "#");
    if (href.includes("#")) return pathname === "/" && hash === href.slice(href.indexOf("#"));
    if (href === "/doctors") return pathname.startsWith("/doctors");
    if (href === "/ai-assistant") return pathname.startsWith("/ai-assistant");
    return pathname === href;
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const storedTheme = window.localStorage.getItem("caresync-theme");
      const resolvedTheme = storedTheme === "dark" || storedTheme === "light"
        ? storedTheme
        : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      setTheme(resolvedTheme);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    window.localStorage.setItem("caresync-theme", nextTheme);
  };

  // Close every header menu on outside interaction, route changes, Escape, or window blur.
  React.useEffect(() => {
    const handleOutsidePointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (accountMenuOpen && accountMenuRef.current && !accountMenuRef.current.contains(target)) setAccountMenuOpen(false);
      if (
        mobileMenuOpen
        && mobileMenuRef.current
        && !mobileMenuRef.current.contains(target)
        && !(event.target as HTMLElement | null)?.closest("button[aria-controls='mobile-navigation']")
      ) setMobileMenuOpenForPath(null);
    };
    const handleWindowBlur = () => {
      setAccountMenuOpen(false);
      setMobileMenuOpenForPath(null);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        setMobileMenuOpenForPath(null);
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointer);
    window.addEventListener("keydown", handleEscape);
    window.addEventListener("blur", handleWindowBlur);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [accountMenuOpen, mobileMenuOpen]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAccountMenuOpen(false);
      setMobileMenuOpenForPath(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setAccountMenuOpen(false);
      setMobileMenuOpenForPath(null);
      notify("You have been signed out.", "success");
      router.replace("/");
    } catch (error) {
      notify(getApiErrorMessage(error), "error");
    } finally {
      setSigningOut(false);
    }
  };

  if (isWorkspaceRoute) return null;
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="mx-auto mt-3 flex min-h-18 max-w-7xl items-center justify-between gap-5 rounded-[2rem] border border-amber-900/10 bg-white/85 px-4 shadow-[0_12px_35px_rgba(30,27,75,0.08)] backdrop-blur-xl sm:rounded-3xl sm:px-6 dark:border-amber-400/20 dark:bg-[#0D1224]/85">
        <Link
          aria-label="CareSync home"
          className="group flex shrink-0 items-center gap-3"
          href="/"
        >
          <span className="relative flex size-10 items-center justify-center rounded-2xl border border-amber-900/15 bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-amber-300 shadow-[0_6px_18px_rgba(30,27,75,0.22)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(217,119,6,0.35)] dark:border-amber-400/25 dark:from-[#12182d] dark:to-[#1e2645] dark:text-amber-300">
            <svg aria-hidden="true" className="size-5 animate-heartbeat-throb" fill="none" viewBox="0 0 24 24">
              <path d="M12 20.2s-6.8-4.3-8.7-8.4C1.8 8.6 3.9 5.2 7.3 5.2c1.9 0 3.6 1 4.7 2.5 1.1-1.5 2.8-2.5 4.7-2.5 3.4 0 5.5 3.4 4 6.6-1.9 4.1-8.7 8.4-8.7 8.4Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
              <path className="animate-ecg-wave text-teal-300 dark:text-amber-200" d="M5.5 12h3l1.1-2.4 2 4.8 1.7-3.4 1.1 1h4.1" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
            </svg>
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-xl font-bold tracking-tight sm:text-2xl">
              <span className="animate-brand-glow inline-block transition-all duration-300 group-hover:brightness-110">CareSync</span>
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-amber-800/80 dark:text-amber-300/80">Concierge Health</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => {
            const active = isNavItemActive(item.href);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`group relative whitespace-nowrap text-sm transition-colors duration-300 ${active ? "font-semibold text-indigo-900 dark:text-amber-300" : "font-medium text-slate-600 hover:text-indigo-800 dark:text-slate-300 dark:hover:text-amber-300"}`}
                href={item.href}
                key={item.href}
              >
                <span className="relative inline-block"><span className="relative inline-block">{item.label}<span aria-hidden="true" className={`absolute -bottom-1 left-0 h-[1.5px] w-full origin-left bg-indigo-800 transition-transform duration-300 ease-out dark:bg-amber-300 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} /></span></span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="group relative flex size-10 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-700 transition-all duration-300 hover:border-emerald-300 hover:text-emerald-600 hover:ring-2 hover:ring-emerald-400/25 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300 dark:hover:ring-amber-400/25 dark:hover:shadow-[0_0_15px_rgba(251,191,36,0.35)]"
            onClick={toggleTheme}
            type="button"
          >
            <Sun aria-hidden="true" className={`absolute size-5 transition-all duration-300 ${theme === "dark" ? "-rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"} transition-transform duration-500 ease-out group-hover:rotate-90`} />
            <Moon aria-hidden="true" className={`absolute size-5 transition-all duration-300 ${theme === "dark" ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-75 opacity-0"} transition-transform duration-500 ease-out group-hover:rotate-45`} />
          </button>
          {!isHydrated ? (
            <span className="inline-block h-9 w-28" />
          ) : user ? (
            <div className="relative" ref={accountMenuRef}>
              <button
                aria-expanded={accountMenuOpen}
                aria-controls="account-menu"
                aria-haspopup="menu"
                className={`group flex items-center gap-2.5 rounded-full border border-amber-900/15 bg-white/95 py-1.5 pl-1.5 pr-3.5 text-left shadow-[0_4px_16px_rgba(30,27,75,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-[0_8px_24px_rgba(217,119,6,0.18)] dark:border-amber-400/25 dark:bg-slate-900/95 dark:hover:border-amber-400 ${accountMenuOpen ? "border-amber-500/60 ring-2 ring-amber-400/25" : ""}`}
                onClick={() => setAccountMenuOpen((open) => !open)}
                type="button"
              >
                <span className="relative shrink-0">
                  <Avatar className="size-9 text-sm ring-2 ring-amber-500/35 transition-transform duration-300 group-hover:scale-105 dark:ring-amber-400/40" image={user.image} name={user.name} />
                  <span
                    aria-hidden="true"
                    title={presenceState === "online" ? "Online now" : presenceState === "away" ? "Away (tab inactive)" : "Offline"}
                    className={`absolute -bottom-0.5 -right-0.5 flex size-3 items-center justify-center rounded-full border-2 border-white shadow-sm transition-colors duration-300 dark:border-slate-900 ${
                      presenceState === "online"
                        ? "bg-emerald-500 ring-2 ring-emerald-400/40"
                        : presenceState === "away"
                          ? "bg-amber-400"
                          : "bg-slate-400"
                    }`}
                  />
                </span>
                <span className="max-w-36">
                  <span className="block truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-indigo-950 dark:text-white dark:group-hover:text-amber-300">{user.name}</span>
                  <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-indigo-950/[0.06] px-2 py-0.2 text-[10px] font-bold uppercase tracking-wider text-indigo-900 dark:bg-amber-400/15 dark:text-amber-300">
                    {roleLabels[user.role]}
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 text-slate-400 transition-transform duration-300 group-hover:text-amber-600 dark:text-slate-400 dark:group-hover:text-amber-300 ${accountMenuOpen ? "rotate-180 text-amber-600" : ""}`}
                />
              </button>

              {accountMenuOpen && (
                <div
                  id="account-menu"
                  className="absolute right-0 top-full z-50 mt-2.5 w-64 overflow-hidden rounded-3xl border border-amber-900/12 bg-white/95 p-2 shadow-[0_24px_50px_rgba(30,27,75,0.16)] backdrop-blur-xl dark:border-amber-400/20 dark:bg-slate-900/95"
                  role="menu"
                >
                  <div className="mb-1.5 rounded-2xl border border-amber-900/10 bg-gradient-to-br from-[#faf9f6] to-[#f3efe6] p-3 dark:border-amber-400/15 dark:from-slate-800/90 dark:to-slate-900">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-10 shrink-0 text-sm ring-2 ring-amber-500/35" image={user.image} name={user.name} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-950 dark:text-white">{user.name}</p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{user.email}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-amber-900/10 pt-2 dark:border-slate-700/80">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1e1b4b] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 dark:bg-amber-400 dark:text-slate-950">
                        <span className={`size-1.5 rounded-full ${presenceState === "online" ? "bg-emerald-400 animate-pulse" : presenceState === "away" ? "bg-amber-300" : "bg-slate-400"}`} />
                        {roleLabels[user.role]}
                      </span>
                      {navStatus?.text && (
                        <span className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          {navStatus.emoji} {navStatus.text}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <Link
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:translate-x-1 hover:bg-indigo-950/[0.05] hover:text-indigo-950 dark:text-slate-200 dark:hover:bg-amber-400/10 dark:hover:text-amber-300"
                      href={dashboardPaths[user.role]}
                      onClick={() => setAccountMenuOpen(false)}
                      role="menuitem"
                    >
                      <LayoutDashboard className="size-3.5 text-indigo-700 dark:text-amber-300" />
                      {user.role === "operator" ? "Schedule queue" : "Dashboard"}
                    </Link>
                    <Link
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:translate-x-1 hover:bg-indigo-950/[0.05] hover:text-indigo-950 dark:text-slate-200 dark:hover:bg-amber-400/10 dark:hover:text-amber-300"
                      href={user.role === "user" ? "/appointments" : dashboardPaths[user.role]}
                      onClick={() => setAccountMenuOpen(false)}
                      role="menuitem"
                    >
                      <Calendar className="size-3.5 text-teal-700 dark:text-amber-300" />
                      {user.role === "user" ? "My appointments" : "Schedule"}
                    </Link>
                    <Link
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:translate-x-1 hover:bg-indigo-950/[0.05] hover:text-indigo-950 dark:text-slate-200 dark:hover:bg-amber-400/10 dark:hover:text-amber-300"
                      href="/profile"
                      onClick={() => setAccountMenuOpen(false)}
                      role="menuitem"
                    >
                      <UserCog className="size-3.5 text-amber-700 dark:text-amber-300" />
                      Profile settings
                    </Link>
                  </div>

                  <div className="mt-1.5 border-t border-slate-200/70 pt-1.5 dark:border-slate-800">
                    <button
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-all duration-200 hover:translate-x-1 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                      disabled={signingOut}
                      onClick={() => void handleSignOut()}
                      role="menuitem"
                      type="button"
                    >
                      <LogOut className="size-3.5" />
                      {signingOut ? "Signing out…" : "Log out"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link className="text-sm font-semibold text-slate-700 hover:text-teal-800" href="/login">Log in</Link>
              <Link className="rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800" href="/register">Create account</Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="group relative flex size-11 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-700 transition-all duration-300 hover:border-emerald-300 hover:text-emerald-600 hover:ring-2 hover:ring-emerald-400/25 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300 dark:hover:ring-amber-400/25 dark:hover:shadow-[0_0_15px_rgba(251,191,36,0.35)]"
            onClick={toggleTheme}
            type="button"
          >
            <Sun aria-hidden="true" className={`absolute size-5 transition-all duration-300 ${theme === "dark" ? "-rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"} transition-transform duration-500 ease-out group-hover:rotate-90`} />
            <Moon aria-hidden="true" className={`absolute size-5 transition-all duration-300 ${theme === "dark" ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-75 opacity-0"} transition-transform duration-500 ease-out group-hover:rotate-45`} />
          </button>
          <button
            aria-controls="mobile-navigation"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className={`relative flex size-11 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:text-emerald-700 hover:ring-2 hover:ring-emerald-500/30 hover:shadow-[0_0_15px_rgba(16,185,129,0.28)] active:translate-y-0 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 ${mobileMenuOpen ? "border-emerald-300 text-emerald-700 ring-2 ring-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.28)]" : ""}`}
            onClick={() => setMobileMenuOpenForPath((openForPath) => openForPath === pathname ? null : pathname)}
            type="button"
          >
            <span className="relative block size-5">
              <svg aria-hidden="true" className={`absolute inset-0 size-5 transition-all duration-300 ${mobileMenuOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`} fill="none" viewBox="0 0 24 24">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
              </svg>
              <svg aria-hidden="true" className={`absolute inset-0 size-5 transition-all duration-300 ${mobileMenuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"}`} fill="none" viewBox="0 0 24 24">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      <div aria-hidden="true" className={`fixed inset-0 top-16 z-30 bg-slate-950/25 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${mobileMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setMobileMenuOpenForPath(null)} />

      <nav
        aria-hidden={!mobileMenuOpen}
        aria-label="Mobile navigation"
        className={`absolute right-4 top-full z-50 mt-3 flex max-h-[calc(100vh-6rem)] w-[calc(100%-2rem)] max-w-sm flex-col overflow-y-auto rounded-2xl border border-emerald-100/80 bg-white/95 p-3 shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-all duration-300 ease-out lg:hidden dark:border-slate-700 dark:bg-slate-900/95 sm:right-6 ${mobileMenuOpen ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none -translate-y-3 scale-[0.98] opacity-0"}`}
        id="mobile-navigation"
        ref={mobileMenuRef}
      >
        {navItems.map((item) => {
          const active = isNavItemActive(item.href);
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`group relative block whitespace-nowrap px-1 py-3 text-sm transition-colors duration-300 hover:translate-x-1 ${active ? "font-semibold text-indigo-900 dark:text-amber-300" : "font-medium text-slate-600 hover:text-indigo-800 dark:text-slate-300 dark:hover:text-amber-300"}`}
              href={item.href}
              key={item.href}
              onClick={() => setMobileMenuOpenForPath(null)}
              tabIndex={mobileMenuOpen ? 0 : -1}
            >
              <span className="relative inline-block">{item.label}<span aria-hidden="true" className={`absolute -bottom-1 left-0 h-[1.5px] w-full origin-left bg-indigo-800 transition-transform duration-300 ease-out dark:bg-amber-300 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} /></span>
            </Link>
          );
        })}
        {isHydrated && user ? (
          <>
            <div className="mb-2 mt-3 flex items-center gap-3 rounded-2xl border border-amber-900/10 bg-gradient-to-br from-[#faf9f6] to-amber-50 p-3 dark:border-amber-400/20 dark:from-slate-800 dark:to-slate-900">
              <Avatar className="size-11 shrink-0 text-sm" image={user.image} name={user.name} />
              <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-950 dark:text-white">{user.name}</p><p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p><span className="mt-1 inline-flex rounded-full bg-[#1e1b4b] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">{roleLabels[user.role]}</span></div>
            </div>
            <Link className="menu-link min-h-11" href={dashboardPaths[user.role]} onClick={() => setMobileMenuOpenForPath(null)} tabIndex={mobileMenuOpen ? 0 : -1}>{user.role === "operator" ? "Schedule queue" : "Dashboard"}</Link>
            <Link className="menu-link min-h-11" href={user.role === "user" ? "/appointments" : dashboardPaths[user.role]} onClick={() => setMobileMenuOpenForPath(null)} tabIndex={mobileMenuOpen ? 0 : -1}>
              {user.role === "user" ? "My appointments" : "Schedule queue"}
            </Link>
            <Link className="menu-link min-h-11" href="/profile" onClick={() => setMobileMenuOpenForPath(null)} tabIndex={mobileMenuOpen ? 0 : -1}>Profile settings</Link>
            <button className="menu-link min-h-11 text-left text-rose-700" disabled={signingOut} onClick={() => void handleSignOut()} tabIndex={mobileMenuOpen ? 0 : -1} type="button">
              {signingOut ? "Signing out…" : "Log out"}
            </button>
          </>
        ) : (
          <>
            <Link className="menu-link" href="/login" onClick={() => setMobileMenuOpenForPath(null)} tabIndex={mobileMenuOpen ? 0 : -1}>Log in</Link>
            <Link className="menu-link text-teal-800" href="/register" onClick={() => setMobileMenuOpenForPath(null)} tabIndex={mobileMenuOpen ? 0 : -1}>Create account</Link>
          </>
        )}
      </nav>
    </header>
  );
}
