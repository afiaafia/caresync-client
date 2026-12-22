"use client";

import { AppointmentsList } from "@/components/appointments-list";
import { ProtectedRoute } from "@/components/protected-route";
import { WorkspaceShell } from "@/components/workspace-shell";

export default function AppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["user"]}>
      <WorkspaceShell>
        <AppointmentsList role="user" />
      </WorkspaceShell>
    </ProtectedRoute>
  );
}
