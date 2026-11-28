import { baseApi } from "@/store/api";

export type CustomerRiskStatus = "CLEAR" | "SUSPICIOUS" | "BLOCKED";
export type CustomerRiskAction = "MARK_SUSPICIOUS" | "BLOCK" | "UNBLOCK";
export type AdminCustomer = { id: string; name: string; email: string; status: "ACTIVE" | "INACTIVE"; riskStatus: CustomerRiskStatus; createdAt: string };
export type AdminCustomerQuery = { search?: string; riskStatus?: CustomerRiskStatus; page: number; limit: number };
export type CustomerDetails = {
  customer: AdminCustomer;
  accounts: Array<{ id: string; maskedAccountNumber: string; accountType: string; status: string; balance: string; currency: string }>;
  transactions: Array<{ id: string; transactionId: string; transactionType: string; fromAccount: { maskedAccountNumber: string } | null; toAccount: { maskedAccountNumber: string } | null; amount: string; fee: string; currency: string; status: string; description: string | null; reversalOf: string | null; createdAt: string }>;
  suspiciousFlags: Array<{ id: string; transactionId: string; reason: string; explanation: string | null; status: string; active: boolean; flaggedAt: string; flaggedBy: { name: string; role: string } | null; reviewedAt: string | null; adminReviewNote: string | null }>;
  riskHistory: Array<{ action: CustomerRiskAction; previousStatus: CustomerRiskStatus; newStatus: CustomerRiskStatus; reason: string; createdAt: string; actor: { name: string; role: string } | null }>;
};
type ListResponse = { status: "success"; data: { customers: AdminCustomer[]; total: number; page: number; limit: number; totalPages: number } };
type DetailsResponse = { status: "success"; data: CustomerDetails };

export const adminCustomersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminCustomers: build.query<ListResponse, AdminCustomerQuery>({
      query: (params) => ({ url: "/admin/customers", params }),
      providesTags: (result) => [{ type: "AdminUsers", id: "CUSTOMERS" }, ...(result?.data.customers.map((row) => ({ type: "AdminUsers" as const, id: row.id })) ?? [])],
    }),
    getAdminCustomerDetails: build.query<DetailsResponse, string>({
      query: (id) => `/admin/customers/${id}`,
      providesTags: (_result, _error, id) => [{ type: "AdminUsers", id: `CUSTOMER_${id}` }],
    }),
    applyCustomerRiskAction: build.mutation<{ status: "success" }, { id: string; action: CustomerRiskAction; reason: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/customers/${id}/risk`, method: "POST", body }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "AdminUsers", id: "CUSTOMERS" }, { type: "AdminUsers", id }, { type: "AdminUsers", id: `CUSTOMER_${id}` }],
    }),
  }),
});

export const { useGetAdminCustomersQuery, useGetAdminCustomerDetailsQuery, useApplyCustomerRiskActionMutation } = adminCustomersApi;
