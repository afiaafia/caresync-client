export const instant = false;
import OperatorDashboard from "@/components/operator-dashboard";
import { WorkspaceShell } from "@/components/workspace-shell";

export default function OperatorDashboardPage() {
  return <WorkspaceShell><OperatorDashboard /></WorkspaceShell>;
}
