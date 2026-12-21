"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
  { label: "Find specialists", href: "/doctors" },
  { label: "Clinics & departments", href: "/#departments" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "AI assistant", href: "/ai-assistant" },
];

export function SiteHeader() {
  const { user, status, signOut } = useAuth();
  const { notify } = useToast();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setMenuOpen(false);
      notify("You have been signed out.", "success");
      router.replace("/");
    } catch (error) {
      notify(getApiErrorMessage(error), "error");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <Link
          aria-label="CareSync home"
          className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-slate-950"
          href="/"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-teal-700 text-white">
            <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" />
              <rect height="20" rx="6" stroke="currentColor" strokeWidth="1.5" width="20" x="2" y="2" />
            </svg>
          </span>
          <span>CareSync</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <Link
              className="text-sm font-medium text-slate-600 transition hover:text-teal-800"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {status === "loading" ? (
            <span className="text-sm text-slate-500" role="status">Loading account…</span>
          ) : user ? (
            <div className="relative">
              <button
                aria-expanded={menuOpen}
                aria-controls="account-menu"
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-left hover:border-teal-300"
                onClick={() => setMenuOpen((open) => !open)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setMenuOpen(false);
                }}
                type="button"
              >
                <Avatar className="size-9 text-sm" image={user.image} name={user.name} />
                <span className="max-w-32">
                  <span className="block truncate text-sm font-semibold text-slate-900">{user.name}</span>
                  <span className="block text-xs text-slate-500">{roleLabels[user.role]}</span>
                </span>
                <span aria-hidden="true" className="text-slate-500">⌄</span>
              </button>
              {menuOpen && (
                <div
                  id="account-menu"
                  className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                  role="menu"
                >
                  <Link className="menu-link" href={dashboardPaths[user.role]} onClick={() => setMenuOpen(false)} role="menuitem">
                    {user.role === "operator" ? "Schedule queue" : "Dashboard"}
                  </Link>
                  <Link className="menu-link" href={user.role === "user" ? "/appointments" : dashboardPaths[user.role]} onClick={() => setMenuOpen(false)} role="menuitem">
                    {user.role === "user" ? "My appointments" : "Schedule"}
                  </Link>
                  <Link className="menu-link" href="/profile" onClick={() => setMenuOpen(false)} role="menuitem">Profile settings</Link>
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

        <details className="relative lg:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-lg border border-slate-200 text-slate-700" aria-label="Open navigation menu">
            <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
            </svg>
          </summary>
          <nav aria-label="Mobile navigation" className="absolute right-0 top-full mt-2 flex w-64 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
            {navItems.map((item) => (
              <Link className="menu-link" href={item.href} key={item.href}>{item.label}</Link>
            ))}
            {user ? (
              <>
                <Link className="menu-link" href={dashboardPaths[user.role]}>{user.name} · {roleLabels[user.role]}</Link>
                <Link className="menu-link" href={user.role === "user" ? "/appointments" : dashboardPaths[user.role]}>
                  {user.role === "user" ? "My appointments" : "Schedule queue"}
                </Link>
                <Link className="menu-link" href="/profile">Profile settings</Link>
                <button className="menu-link text-left text-rose-700" disabled={signingOut} onClick={() => void handleSignOut()} type="button">
                  {signingOut ? "Signing out…" : "Log out"}
                </button>
              </>
            ) : (
              <>
                <Link className="menu-link" href="/login">Log in</Link>
                <Link className="menu-link text-teal-800" href="/register">Create account</Link>
              </>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}
