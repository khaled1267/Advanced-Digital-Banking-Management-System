"use client";

import { useState } from "react";
import { Search, ShieldAlert, X } from "lucide-react";
import { useApplyCustomerRiskActionMutation, useGetAdminCustomerDetailsQuery, useGetAdminCustomersQuery, type AdminCustomer, type CustomerRiskAction, type CustomerRiskStatus } from "@/store/adminCustomersApi";

const inputClass = "w-full rounded-xl border border-white/[0.08] bg-[#10182b] px-3.5 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-400";
function apiMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "data" in error && typeof error.data === "object" && error.data !== null && "message" in error.data && typeof error.data.message === "string") return error.data.message;
  return "Could not complete the request. Please try again.";
}
function dateText(value: string) { return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)); }
function badge(status: string) { return status === "BLOCKED" ? "bg-rose-400/10 text-rose-200" : status === "SUSPICIOUS" ? "bg-amber-300/10 text-amber-100" : "bg-emerald-400/10 text-emerald-200"; }

export function AdminCustomerRiskManager() {
  const [search, setSearch] = useState("");
  const [riskStatus, setRiskStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [pendingAction, setPendingAction] = useState<CustomerRiskAction | null>(null);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const query = useGetAdminCustomersQuery({ search: search.trim() || undefined, riskStatus: riskStatus ? riskStatus as CustomerRiskStatus : undefined, page, limit: 10 });
  const detailsQuery = useGetAdminCustomerDetailsQuery(selectedId, { skip: !selectedId });
  const [applyAction, actionState] = useApplyCustomerRiskActionMutation();
  const list = query.data?.data;
  const details = detailsQuery.data?.data;
  const selected = list?.customers.find((customer) => customer.id === selectedId);
  const actionLabel = pendingAction === "BLOCK" ? "Block customer" : pendingAction === "UNBLOCK" ? "Unblock customer" : "Mark suspicious";

  function chooseAction(action: CustomerRiskAction) { setPendingAction(action); setReason(""); setError(""); setMessage(""); }
  async function submitAction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pendingAction || !selectedId) return;
    setError("");
    try {
      await applyAction({ id: selectedId, action: pendingAction, reason }).unwrap();
      setMessage(`${actionLabel} completed.`);
      setPendingAction(null);
      setReason("");
    } catch (failure: unknown) { setError(apiMessage(failure)); }
  }

  return <main className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
    <header className="mb-6"><p className="text-xs font-medium text-slate-400">Administration</p><h1 className="mt-1.5 text-2xl font-semibold text-slate-100">Customer risk management</h1><p className="mt-1 text-sm text-slate-400">Review flagged activity and control customer access with a reasoned audit trail.</p></header>
    {(message || error) && <div role={error ? "alert" : "status"} className={`mb-4 rounded-xl border px-4 py-3 text-sm ${error ? "border-rose-400/20 bg-rose-400/10 text-rose-200" : "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"}`}>{error || message}</div>}
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
      <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#10182b]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Search customers</span><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input className={`${inputClass} pl-10`} placeholder="Search name or email" value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }}/></label><select aria-label="Filter risk status" className={`${inputClass} sm:w-44`} value={riskStatus} onChange={(event) => { setPage(1); setRiskStatus(event.target.value); }}><option value="">All risk statuses</option><option value="CLEAR">Clear</option><option value="SUSPICIOUS">Suspicious</option><option value="BLOCKED">Blocked</option></select></div>
        {query.isLoading ? <p role="status" className="p-10 text-center text-sm text-slate-400">Loading customers…</p> : query.isError ? <p role="alert" className="p-10 text-center text-sm text-rose-200">{apiMessage(query.error)}</p> : list?.customers.length ? <div className="divide-y divide-white/[0.06]">{list.customers.map((customer: AdminCustomer) => <button type="button" key={customer.id} onClick={() => { setSelectedId(customer.id); setMessage(""); setError(""); }} className={`flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/[0.04] ${selectedId === customer.id ? "bg-white/[0.04]" : ""}`}><span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-100">{customer.name}</span><span className="mt-1 block truncate text-xs text-slate-400">{customer.email}</span></span><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${badge(customer.riskStatus)}`}>{customer.riskStatus}</span></button>)}</div> : <p className="p-10 text-center text-sm text-slate-400">No customers found.</p>}
        {list && <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-4 text-xs text-slate-400"><span>{list.total} customers · Page {page} of {Math.max(list.totalPages, 1)}</span><span className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-white/[0.08] px-3 py-2 disabled:opacity-40">Previous</button><button disabled={page >= list.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-white/[0.08] px-3 py-2 disabled:opacity-40">Next</button></span></div>}
      </section>
      <section className="rounded-2xl border border-white/[0.08] bg-[#10182b] p-5">
        {!selectedId ? <div className="py-12 text-center text-sm text-slate-400"><ShieldAlert size={24} className="mx-auto mb-3"/>Select a customer to inspect accounts, transactions and risk history.</div> : detailsQuery.isLoading ? <p role="status" className="py-10 text-center text-sm text-slate-400">Loading customer details…</p> : detailsQuery.isError || !details ? <p role="alert" className="py-10 text-center text-sm text-rose-200">{apiMessage(detailsQuery.error)}</p> : <>
          <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-200">Customer details</p><h2 className="mt-1 text-lg font-semibold text-slate-100">{details.customer.name}</h2><p className="mt-1 text-xs text-slate-400">{details.customer.email}</p></div><button type="button" onClick={() => setSelectedId("")} aria-label="Close customer details" className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06]"><X size={17}/></button></div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${badge(details.customer.riskStatus)}`}>{details.customer.riskStatus}</span><div className="flex flex-wrap gap-2">{details.customer.riskStatus === "CLEAR" && <button onClick={() => chooseAction("MARK_SUSPICIOUS")} className="rounded-lg border border-amber-300/20 px-3 py-2 text-xs font-semibold text-amber-100">Mark suspicious</button>}{details.customer.riskStatus === "SUSPICIOUS" && <button onClick={() => chooseAction("BLOCK")} className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white">Block customer</button>}{details.customer.riskStatus === "BLOCKED" && <button onClick={() => chooseAction("UNBLOCK")} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white">Unblock customer</button>}</div></div>
          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-300">Bank accounts</h3>{details.accounts.length ? <div className="mt-2 space-y-2">{details.accounts.map((account) => <div key={account.id} className="flex justify-between gap-3 rounded-xl bg-[#080c18] p-3 text-xs"><span className="text-slate-300">{account.accountType} · {account.maskedAccountNumber}<span className="block mt-1 text-slate-500">Account {account.status}</span></span><span className="text-right font-semibold text-slate-200">{account.currency} {account.balance}</span></div>)}</div> : <p className="mt-2 text-xs text-slate-500">No bank accounts.</p>}
          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-300">Related suspicious flags</h3>{details.suspiciousFlags.length ? <div className="mt-2 space-y-2">{details.suspiciousFlags.map((flag) => <div key={flag.id} className="rounded-xl bg-[#080c18] p-3 text-xs"><p className="font-semibold text-amber-100">{flag.reason} · {flag.status}{flag.active ? " · Active" : ""}</p><p className="mt-1 text-slate-400">{flag.explanation || "No explanation"} · {flag.flaggedBy?.name ?? "Staff"} · {dateText(flag.flaggedAt)}</p>{flag.adminReviewNote && <p className="mt-1 text-slate-500">Admin note: {flag.adminReviewNote}</p>}</div>)}</div> : <p className="mt-2 text-xs text-slate-500">No transaction flags found in the displayed history.</p>}
          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-300">Recent transaction history</h3>{details.transactions.length ? <div className="mt-2 max-h-64 space-y-2 overflow-auto">{details.transactions.map((transaction) => <div key={transaction.id} className="rounded-xl bg-[#080c18] p-3 text-xs"><div className="flex justify-between gap-2"><span className="font-mono text-slate-200">{transaction.transactionId}</span><span className="text-slate-400">{transaction.status}</span></div><p className="mt-1 text-slate-400">{transaction.transactionType} · {transaction.currency} {transaction.amount} · Fee {transaction.fee} · {dateText(transaction.createdAt)}</p></div>)}</div> : <p className="mt-2 text-xs text-slate-500">No transactions.</p>}
          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-300">Risk action history</h3>{details.riskHistory.length ? <ol className="mt-2 space-y-2">{details.riskHistory.map((entry, index) => <li key={`${entry.createdAt}-${index}`} className="rounded-xl bg-[#080c18] p-3 text-xs"><p className="font-semibold text-slate-200">{entry.action.replaceAll("_", " ")} · {entry.previousStatus} → {entry.newStatus}</p><p className="mt-1 text-slate-400">{entry.reason} · {entry.actor?.name ?? "Admin"} · {dateText(entry.createdAt)}</p></li>)}</ol> : <p className="mt-2 text-xs text-slate-500">No risk actions recorded.</p>}
        </>}
      </section>
    </div>
    {pendingAction && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"><form role="dialog" aria-modal="true" aria-labelledby="risk-action-title" onSubmit={submitAction} className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#10182b] p-5 shadow-xl"><div className="flex items-start justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-200">Confirm customer risk action</p><h2 id="risk-action-title" className="mt-1 text-lg font-semibold text-slate-100">{actionLabel}</h2><p className="mt-1 text-xs text-slate-400">{selected?.name ?? details?.customer.name}</p></div><button type="button" onClick={() => setPendingAction(null)} aria-label="Close confirmation" className="rounded-lg p-2 text-slate-400"><X size={17}/></button></div><label className="mt-5 block text-xs font-medium text-slate-300">Required reason<textarea className={`${inputClass} mt-2 min-h-24 resize-y`} value={reason} onChange={(event) => setReason(event.target.value)} minLength={3} maxLength={500} required/></label>{error && <p role="alert" className="mt-3 text-xs text-rose-200">{error}</p>}<div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setPendingAction(null)} className="rounded-xl border border-white/[0.08] px-4 py-2.5 text-sm text-slate-300">Cancel</button><button type="submit" disabled={actionState.isLoading || reason.trim().length < 3} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{actionState.isLoading ? "Saving…" : "Confirm"}</button></div></form></div>}
  </main>;
}
