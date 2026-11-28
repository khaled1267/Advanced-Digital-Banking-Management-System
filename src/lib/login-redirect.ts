import type { AuthUser } from "@/store/authApi";

const dashboardPathByRole: Record<AuthUser["role"], string> = {
  ADMIN: "/admin/dashboard",
  STAFF: "/staff/dashboard",
  CUSTOMER: "/dashboard",
};

export function getLoginRedirectPath(role: unknown): string | null {
  if (
    typeof role !== "string" ||
    !Object.prototype.hasOwnProperty.call(dashboardPathByRole, role)
  ) {
    return null;
  }

  return dashboardPathByRole[role as AuthUser["role"]];
}
