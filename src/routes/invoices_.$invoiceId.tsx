import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import { RecordPaymentModal } from "@/components/billings/RecordPaymentModal";
import api from "@/lib/api";
import type { Invoice } from "@/types/billing";

export const Route = createFileRoute("/invoices_/$invoiceId")({
  head: () => ({ meta: [{ title: "Invoice — DentFlow" }] }),
  component: InvoicePage,
});

const money = (value: unknown) =>
  `${(Number(value) || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} MAD`;

const date = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("fr-FR") : "—";

const statusStyles: Record<string, [string, string]> = {
  paid: ["Paid", "bg-emerald-500/10 text-emerald-600"],
  partially_paid: ["Partial", "bg-amber-500/10 text-amber-600"],
  pending: ["Unpaid", "bg-amber-500/10 text-amber-600"],
  overdue: ["Overdue", "bg-red-500/10 text-red-600"],
  draft: ["Draft", "bg-muted text-muted-foreground"],
  cancelled: ["Cancelled", "bg-muted text-muted-foreground"],
};

const card = "rounded-2xl border border-border bg-card p-5";
const outline = "inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:bg-muted disabled:opacity-50";

function InvoicePage() {
  const { invoiceId } = Route.useParams();

  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/invoices/${invoiceId}`);
      setInvoice(res.data?.data ?? res.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to load this invoice.");
    } finally {
      setLoading(false);
    }
  }, [invoiceId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Exécute une action puis recharge la facture
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Action failed.");
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  // Deux clics pour les actions sensibles
  const confirmThen = (key: string, action: () => Promise<unknown>) => {
    if (confirm !== key) return setConfirm(key);
    void run(action);
  };

  const back = (
    <Link to="/billing" className={outline}>
      <ArrowLeft className="h-4 w-4" /> Billing
    </Link>
  );

  if (loading || !invoice) {
    return (
      <AppShell>
        <PageHeader title="Invoice" actions={back} />
        <p className="text-sm text-muted-foreground">{loading ? "Loading..." : error || "Invoice not found."}</p>
      </AppShell>
    );
  }

  const payments: any[] = invoice.payments ?? [];
  const items: any[] = invoice.items ?? [];
  const total = Number(invoice.total) || 0;
  const paid = invoice.payments
    ? payments.filter((p) => p.status === "completed").reduce((sum, p) => sum + Number(p.amount), 0)
    : Number(invoice.paid_amount ?? invoice.paid ?? 0);

  let status = String(invoice.status ?? "pending").toLowerCase();
  const closed = status === "draft" || status === "cancelled";
  const remaining = closed ? 0 : Math.max(total - paid, 0);
  if (remaining > 0 && invoice.due_date && new Date(invoice.due_date) < new Date()) status = "overdue";

  const [label, style] = statusStyles[status] ?? [status, "bg-muted text-muted-foreground"];
  const patient = invoice.patient;
  const patientName =
    patient?.full_name ||
    patient?.name ||
    [patient?.first_name, patient?.last_name].filter(Boolean).join(" ") ||
    `Patient #${invoice.patient_id}`;

  const setStatus = (next: string) => api.put(`/invoices/${invoiceId}`, { status: next });

  return (
    <AppShell>
      <PageHeader
        title={invoice.invoice_number ?? `Invoice #${invoice.id}`}
        description={`${patientName} · Issued ${date(invoice.issued_at ?? invoice.created_at)} · Due ${date(invoice.due_date)}`}
        actions={
          <>
            {back}
            {invoice.status === "draft" && (
              <button type="button" disabled={busy} onClick={() => void run(() => setStatus("pending"))} className={outline}>
                Issue invoice
              </button>
            )}
            {invoice.status !== "cancelled" && invoice.status !== "paid" && (
              <button type="button" disabled={busy} onClick={() => confirmThen("cancel", () => setStatus("cancelled"))} className={`${outline} text-red-600`}>
                {confirm === "cancel" ? "Confirm cancel?" : "Cancel invoice"}
              </button>
            )}
            {remaining > 0 && (
              <button type="button" onClick={() => setPaying(true)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                <Plus className="h-4 w-4" /> Record Payment
              </button>
            )}
          </>
        }
      />

      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          ["Total", total, "text-foreground"],
          ["Paid", paid, "text-emerald-600"],
          ["Remaining", remaining, "text-amber-600"],
        ].map(([name, value, color]) => (
          <div key={name as string} className={card}>
            <p className="text-sm text-muted-foreground">{name}</p>
            <p className={`mt-1 text-2xl font-bold tabular-nums ${color}`}>{money(value)}</p>
          </div>
        ))}
      </div>

      <section className={`${card} mb-6`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Details</h3>
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${style}`}>{label}</span>
        </div>

        <ul className="mt-3 divide-y divide-border/60 text-sm">
          {items.map((item, i) => (
            <li key={item.id ?? i} className="flex justify-between gap-4 py-2.5">
              <span>
                {item.description ?? item.title ?? item.name ?? `Item ${i + 1}`}
                {Number(item.quantity) > 1 && ` × ${item.quantity}`}
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {money(item.total ?? Number(item.unit_price) * Number(item.quantity ?? 1))}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
          {[
            ["Subtotal", money(invoice.subtotal)],
            ["Discount", Number(invoice.discount) > 0 ? `- ${money(invoice.discount)}` : money(0)],
            ["Tax", money(invoice.tax)],
            ["Total", money(total)],
          ].map(([name, value]) => (
            <div key={name} className="flex justify-between last:font-bold">
              <dt>{name}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        {invoice.notes && <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{invoice.notes}</p>}
      </section>

      <section className={card}>
        <h3 className="font-semibold">Payments</h3>
        {payments.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No payments yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border/60 text-sm">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2.5">
                <span className="capitalize">{String(p.payment_method ?? "").replace(/_/g, " ")}</span>
                <span className="text-muted-foreground">{date(p.paid_at ?? p.created_at)}</span>
                <span className="ml-auto font-semibold tabular-nums">{money(p.amount)}</span>
                <button type="button" disabled={busy} onClick={() => confirmThen(`pay-${p.id}`, () => api.delete(`/payments/${p.id}`))} aria-label="Delete payment" className="rounded-lg p-2 text-xs font-medium text-muted-foreground hover:bg-red-500/10 hover:text-red-600">
                  {confirm === `pay-${p.id}` ? "Confirm?" : <Trash2 className="h-4 w-4" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {paying && (
        <RecordPaymentModal
          invoices={[invoice as Invoice]}
          onClose={() => setPaying(false)}
          onSuccess={() => {
            setPaying(false);
            void load();
          }}
        />
      )}
    </AppShell>
  );
}