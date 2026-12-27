import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Plus, Receipt, Search } from "lucide-react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import { NewInvoiceModal } from "@/components/billings/NewInvoiceModal";
import { RecordPaymentModal } from "@/components/billings/RecordPaymentModal";
import api from "@/lib/api";
import type { Invoice, Patient, Payment } from "@/types/billing";

export const Route = createFileRoute("/billing")({
  head: () => ({ meta: [{ title: "Billing — DentFlow" }] }),
  component: BillingPage,
});

const money = (value: number) =>
  `${value.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} MAD`;

const date = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("fr-FR") : "—";

const patientName = (invoice?: Invoice) => {
  const p = invoice?.patient;
  return (
    p?.full_name ||
    p?.name ||
    [p?.first_name, p?.last_name].filter(Boolean).join(" ") ||
    (invoice?.patient_id ? `Patient #${invoice.patient_id}` : "—")
  );
};

// Charge toutes les pages d'une liste Laravel
async function fetchAll<T>(url: string): Promise<T[]> {
  const all: T[] = [];
  let page = 1;
  let last = 1;
  do {
    const res = await api.get(url, { params: { page } });
    const list = res.data?.data?.data ?? res.data?.data ?? res.data;
    if (Array.isArray(list)) all.push(...list);
    last = res.data?.meta?.last_page ?? res.data?.data?.last_page ?? res.data?.last_page ?? 1;
    page++;
  } while (page <= last);
  return all;
}

// Montant payé, reste et statut affiché d'une facture
function describe(invoice: Invoice) {
  const total = Number(invoice.total) || 0;
  let status = String(invoice.status ?? "pending").toLowerCase();

  const fromPayments = invoice.payments
    ?.filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const paid = Number(invoice.paid_amount ?? invoice.paid ?? fromPayments ?? (status === "paid" ? total : 0));

  const closed = status === "draft" || status === "cancelled";
  const remaining = closed ? 0 : Math.max(total - paid, 0);
  const due = (invoice as { due_date?: string | null }).due_date;
  if (remaining > 0 && due && new Date(due) < new Date()) status = "overdue";

  return { total, paid, remaining, status };
}

const statusStyles: Record<string, [string, string]> = {
  paid: ["Paid", "bg-emerald-500/10 text-emerald-600"],
  partially_paid: ["Partial", "bg-amber-500/10 text-amber-600"],
  pending: ["Unpaid", "bg-amber-500/10 text-amber-600"],
  overdue: ["Overdue", "bg-red-500/10 text-red-600"],
  draft: ["Draft", "bg-muted text-muted-foreground"],
  cancelled: ["Cancelled", "bg-muted text-muted-foreground"],
};

const filters = ["all", "unpaid", "paid"] as const;

function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [newInvoice, setNewInvoice] = useState(false);
  // Factures proposées dans la fenêtre de paiement
  const [paying, setPaying] = useState<Invoice[] | null>(null);

  const load = useCallback(async () => {
    try {
      setError("");
      const [inv, pat, pay, sum] = await Promise.all([
        fetchAll<Invoice>("/invoices"),
        fetchAll<Patient>("/patients"),
        api.get("/payments"),
        api.get("/billing/summary"),
      ]);
      setInvoices(inv);
      setPatients(pat);
      setPayments(pay.data?.data ?? []);
      setSummary(sum.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load billing data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const done = () => {
    setNewInvoice(false);
    setPaying(null);
    void load();
  };

  const payable = invoices.filter((i) => describe(i).remaining > 0);
  const query = search.trim().toLowerCase();

  const rows = invoices.filter((invoice) => {
    const { remaining, status } = describe(invoice);
    if (filter === "unpaid" && remaining <= 0) return false;
    if (filter === "paid" && status !== "paid") return false;
    const number = (invoice as { invoice_number?: string }).invoice_number ?? "";
    return `${patientName(invoice)} ${number}`.toLowerCase().includes(query);
  });

  const cards = [
    { label: "Invoiced", value: summary.total_invoiced, note: `${summary.invoice_count ?? 0} invoices`, color: "text-foreground" },
    { label: "Collected", value: summary.total_paid, note: `${summary.paid_invoices ?? 0} fully paid`, color: "text-emerald-600" },
    { label: "Outstanding", value: summary.outstanding, note: `${money(summary.overdue ?? 0)} overdue`, color: "text-amber-600" },
  ];

  return (
    <AppShell>
      <PageHeader
        title="Billing"
        description="Invoices and payments of your clinic"
        actions={
          <>
            <button type="button" onClick={() => setNewInvoice(true)} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:bg-muted">
              <Receipt className="h-4 w-4" /> New Invoice
            </button>
            <button type="button" disabled={payable.length === 0} onClick={() => setPaying(payable)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              <Plus className="h-4 w-4" /> Record Payment
            </button>
          </>
        }
      />

      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{c.label}</p>
            <p className={`mt-1 text-2xl font-bold tabular-nums ${c.color}`}>{money(c.value ?? 0)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
          </div>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Patient or invoice number" aria-label="Search invoices" className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary" />
        </div>
        <div className="flex gap-2">
          {filters.map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full whitespace-nowrap text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr>
              {["Invoice", "Patient", "Total", "Paid", "Remaining", "Status", ""].map((h, i) => (
                <th key={i} className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((invoice) => {
              const { total, paid, remaining, status } = describe(invoice);
              const [label, style] = statusStyles[status] ?? [status, "bg-muted text-muted-foreground"];
              return (
                <tr key={invoice.id} className="border-b border-border/60 last:border-0 hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <Link to="/invoices/$invoiceId" params={{ invoiceId: String(invoice.id) }} className="font-medium text-primary hover:underline">
                      {(invoice as { invoice_number?: string }).invoice_number ?? `#${invoice.id}`}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{patientName(invoice)}</td>
                  <td className="px-4 py-3 tabular-nums">{money(total)}</td>
                  <td className="px-4 py-3 tabular-nums">{money(paid)}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{money(remaining)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${style}`}>{label}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {remaining > 0 && (
                      <button type="button" onClick={() => setPaying([invoice])} className="rounded-lg border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10">
                        Pay
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(loading || rows.length === 0) && (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            {loading ? "Loading..." : "No invoice found."}
          </p>
        )}
      </div>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h3 className="font-semibold">Recent payments</h3>
        <ul className="mt-2 divide-y divide-border/60">
          {payments.slice(0, 5).map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span>
                {patientName(
                  invoices.find(
                    (i) => i.id === ((p as any).invoice_id ?? (p as any).invoice?.id),
                  ),
                )}
              </span>
              <span className="ml-auto text-muted-foreground">{date(p.paid_at)}</span>
              <span className="font-semibold tabular-nums text-emerald-600">{money(Number(p.amount))}</span>
            </li>
          ))}
        </ul>
        {payments.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No payments yet.</p>}
      </section>

      {newInvoice && (
        <NewInvoiceModal patients={patients} onClose={() => setNewInvoice(false)} onSuccess={done} />
      )}
      {paying && (
        <RecordPaymentModal invoices={paying} onClose={() => setPaying(null)} onSuccess={done} />
      )}
    </AppShell>
  );
}