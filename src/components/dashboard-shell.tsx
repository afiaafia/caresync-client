"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { useAuth } from "@/context/auth-context";

const roleLabels = {
  user: "Patient",
  operator: "Doctor",
  admin: "Administrator",
} as const;

const roleDashboard = {
  user: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const;

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;

  const links = [
    { href: roleDashboard[user.role], label: "Overview" },
    ...(user.role === "user"
      ? [
          { href: "/appointments", label: "My appointments" },
          { href: "/doctor-application", label: "Apply as a doctor" },
        ]
      : user.role === "operator"
        ? [{ href: `${roleDashboard.operator}#schedule`, label: "Schedule queue" }]
        : [{ href: `${roleDashboard.admin}#departments`, label: "Departments" }]),
    { href: "/profile", label: "Profile settings" },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-800">{roleLabels[user.role]} workspace</p>
          <p className="mt-1 text-sm text-slate-600">Manage your CareSync experience.</p>
        </div>
        <nav aria-label="Dashboard navigation" className="flex flex-wrap gap-2">
          {links.map((link) => (
            <Link className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900" href={link.href} key={link.href}>{link.label}</Link>
          ))}
        </nav>
      </div>
      {children}
    </div>
  );
}
