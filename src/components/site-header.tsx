"use client";

import React from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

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
  const { user, status, signOut } = useAuth();
  const { notify } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpenForPath, setMobileMenuOpenForPath] = useState<string | null>(null);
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

  // outside-menu-close
  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest("#mobile-navigation") && !target.closest("button[aria-controls='mobile-navigation']")) {
        setMobileMenuOpenForPath(null);
      }
    };
    const handleWindowBlur = () => setMobileMenuOpenForPath(null);
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("blur", handleWindowBlur);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        setMobileMenuOpenForPath(null);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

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

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="mx-auto mt-3 flex min-h-18 max-w-7xl items-center justify-between gap-5 rounded-[2rem] border border-amber-900/10 bg-white/85 px-4 shadow-[0_12px_35px_rgba(30,27,75,0.08)] backdrop-blur-xl sm:rounded-3xl sm:px-6 dark:border-amber-400/20 dark:bg-[#0D1224]/85">
        <Link
          aria-label="CareSync home"
          className="group flex shrink-0 items-center gap-3"
          href="/"
        >
          <span className="flex size-11 items-center justify-center rounded-xl border border-indigo-300/30 bg-gradient-to-br from-indigo-950 via-indigo-800 to-teal-700 text-white shadow-[0_0_20px_rgba(79,70,229,0.28)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_28px_rgba(217,119,6,0.45)] dark:border-amber-300/30 dark:from-amber-400 dark:via-amber-500 dark:to-indigo-600 dark:text-slate-950 dark:shadow-[0_0_22px_rgba(251,191,36,0.35)]">
            <svg aria-hidden="true" className="size-7" fill="none" viewBox="0 0 24 24">
              <path d="M12 4v16M4 12h16" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
              <path d="M2.5 12h4l1.4-3.2 2.6 6.4 2.2-4.2 1.3 1h7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.35" />
            </svg>
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-xl font-bold tracking-tight sm:text-2xl">
              <span className="text-slate-950 transition-all duration-300 group-hover:text-indigo-950 dark:text-white dark:group-hover:text-amber-100">Care</span><span className="bg-gradient-to-r from-indigo-700 via-teal-600 to-amber-600 bg-clip-text text-transparent transition-all duration-300 group-hover:brightness-125 dark:from-amber-300 dark:via-yellow-200 dark:to-indigo-300">Sync</span>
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
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-1 left-0 h-[1.5px] w-full origin-left bg-indigo-800 transition-transform duration-300 ease-out dark:bg-amber-300 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                />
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
          {status === "loading" ? (
            <span className="text-sm text-slate-500" role="status">Loading account…</span>
          ) : user ? (
            <div className="relative">
              <button
                aria-expanded={accountMenuOpen}
                aria-controls="account-menu"
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-left hover:border-teal-300"
                onClick={() => setAccountMenuOpen((open) => !open)}
                type="button"
              >
                <Avatar className="size-9 text-sm" image={user.image} name={user.name} />
                <span className="max-w-32">
                  <span className="block truncate text-sm font-semibold text-slate-900">{user.name}</span>
                  <span className="block text-xs text-slate-500">{roleLabels[user.role]}</span>
                </span>
                <span aria-hidden="true" className="text-slate-500">⌄</span>
              </button>
              {accountMenuOpen && (
                <div
                  id="account-menu"
                  className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                  role="menu"
                >
                  <Link className="menu-link" href={dashboardPaths[user.role]} onClick={() => setAccountMenuOpen(false)} role="menuitem">
                    {user.role === "operator" ? "Schedule queue" : "Dashboard"}
                  </Link>
                  <Link className="menu-link" href={user.role === "user" ? "/appointments" : dashboardPaths[user.role]} onClick={() => setAccountMenuOpen(false)} role="menuitem">
                    {user.role === "user" ? "My appointments" : "Schedule"}
                  </Link>
                  <Link className="menu-link" href="/profile" onClick={() => setAccountMenuOpen(false)} role="menuitem">Profile settings</Link>
                  <button
                    className="menu-link w-full text-left text-rose-700 disabled:opacity-50"
                    disabled={signingOut}
                    onClick={() => void handleSignOut()}
                    role="menuitem"
                    type="button"
                  >
                    {signingOut ? "Signing out…" : "Log out"}
                  </button>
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
              {item.label}
              <span
                aria-hidden="true"
                className={`absolute -bottom-1 left-0 h-[1.5px] w-full origin-left bg-indigo-800 transition-transform duration-300 ease-out dark:bg-amber-300 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
              />
            </Link>
          );
        })}
        {user ? (
          <>
            <Link className="menu-link" href={dashboardPaths[user.role]} onClick={() => setMobileMenuOpenForPath(null)} tabIndex={mobileMenuOpen ? 0 : -1}>{user.name} · {roleLabels[user.role]}</Link>
            <Link className="menu-link" href={user.role === "user" ? "/appointments" : dashboardPaths[user.role]} onClick={() => setMobileMenuOpenForPath(null)} tabIndex={mobileMenuOpen ? 0 : -1}>
              {user.role === "user" ? "My appointments" : "Schedule queue"}
            </Link>
            <Link className="menu-link" href="/profile" onClick={() => setMobileMenuOpenForPath(null)} tabIndex={mobileMenuOpen ? 0 : -1}>Profile settings</Link>
            <button className="menu-link text-left text-rose-700" disabled={signingOut} onClick={() => void handleSignOut()} tabIndex={mobileMenuOpen ? 0 : -1} type="button">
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
