"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { motion } from "framer-motion";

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
    <div className="mx-3 my-6 w-auto max-w-7xl flex-1 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-6 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:px-6 lg:px-8 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
      <motion.div className="mb-6 flex flex-wrap items-center justify-between gap-3" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-800 dark:text-teal-300">{roleLabels[user.role]} workspace</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Manage your CareSync experience.</p>
        </div>
        <nav aria-label="Dashboard navigation" className="flex flex-wrap gap-2">
          {links.map((link) => (
            <Link className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-700 dark:hover:bg-teal-950/40 dark:hover:text-teal-300" href={link.href} key={link.href}>{link.label}</Link>
          ))}
        </nav>
      </motion.div>
      {children}
    </div>
  );
}
