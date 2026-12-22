export const instant = false;
import PatientDashboard from "@/components/patient-dashboard";
import { WorkspaceShell } from "@/components/workspace-shell";

export default function PatientDashboardPage() {
  return <WorkspaceShell><PatientDashboard /></WorkspaceShell>;
}
