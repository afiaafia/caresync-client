"use client";

import { ProtectedRoute } from "@/components/protected-route";
import type { AuthRole } from "@/lib/auth-api";

const details: Record<AuthRole, { title: string; description: string }> = {
  user: {
    title: "Patient area",
    description: "This area is available to signed-in patient accounts.",
  },
  operator: {
    title: "Doctor area",
    description: "This area is available to approved doctor accounts.",
  },
  admin: {
    title: "Admin area",
    description: "This area is available to administrators.",
  },
};

export function RoleDashboard({ role }: { role: AuthRole }) {
  const content = details[role];

  return (
    <ProtectedRoute allowedRoles={[role]}>
      <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-800">
          Role-protected area
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
          {content.title}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
          {content.description}
        </p>
      </section>
    </ProtectedRoute>
  );
}
