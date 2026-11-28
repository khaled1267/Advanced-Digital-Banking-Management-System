import { AdminCustomerRiskManager } from "@/components/AdminCustomerRiskManager";
import { DashboardShell } from "@/components/DashboardShell";
import { requireDashboardRole } from "@/lib/authorization";

export default async function AdminCustomerRiskPage() {
  await requireDashboardRole("ADMIN");
  return <DashboardShell role="admin"><AdminCustomerRiskManager /></DashboardShell>;
}
