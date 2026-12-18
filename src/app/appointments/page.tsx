"use client";

import { AppointmentsList } from "@/components/appointments-list";
import { ProtectedRoute } from "@/components/protected-route";

export default function AppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["user"]}>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <AppointmentsList role="user" />
      </main>
    </ProtectedRoute>
  );
}
