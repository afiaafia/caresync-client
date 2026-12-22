export const instant = false;
import AdminDashboard from "@/components/admin-dashboard";
import { WorkspaceShell } from "@/components/workspace-shell";

export default function AdminDashboardPage() {
  return <WorkspaceShell><AdminDashboard /></WorkspaceShell>;
}
