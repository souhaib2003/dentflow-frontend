import { createFileRoute } from "@tanstack/react-router";
import {
  CreditCard,
  Printer,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import api from "@/lib/api";

export const Route = createFileRoute("/payments")({
  head: () => ({
    meta: [
      { title: "Payments — DentFlow" },
      {
        name: "description",
        content: "Search, filter and review all payments received by your clinic.",
      },
    ],
  }),

  component: PaymentsPage,
});

/* ==========================================================================
   TYPES
   ========================================================================== */

type Patient = {
  id: number;
  full_name?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
};

type Invoice = {
  id: number;
  invoice_number: string;
  patient?: Patient;
  total: number | string;
};

type Payment = {
  id: number;
  invoice_id: number;
  invoice?: Invoice;
  amount: number | string;
  payment_method: string;
  status: string;
  transaction_reference?: string | null;
  paid_at?: string | null;
  notes?: string | null;
  created_at?: string;
};

type PaginatedResponse<T> = {
  data: T[];
  current_page?: number;
  last_page?: number;
  total?: number;
};

/* ==========================================================================
   HELPERS
   ========================================================================== */

function toNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function formatMoney(value: unknown): string {
  return `${toNumber(value).toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getPatientName(patient?: Patient | null): string {
  if (!patient) return "Unknown patient";
  if (patient.full_name) return patient.full_name;
  if (patient.name) return patient.name;
  const fullName = [patient.first_name, patient.last_name]
    .filter(Boolean)
    .join(" ");
  return fullName || `Patient #${patient.id}`;
}

function normalizeStatus(status?: string | null): string {
  if (!status) return "Unknown";
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatPaymentMethod(method?: string | null): string {
  if (!method) return "Payment";
  const labels: Record<string, string> = {
    cash: "Cash",
    card: "Card",
    bank_transfer: "Bank transfer",
    transfer: "Bank transfer",
    insurance: "Insurance",
    cheque: "Cheque",
  };
  return labels[method.toLowerCase()] ?? normalizeStatus(method);
}

function getStatusTone(status: string): string {
  const normalized = status.toLowerCase();
  const styles: Record<string, string> = {
    completed:
      "border-emerald-500/15 bg-emerald-500/10 text-emerald-600",
    pending: "border-amber-500/15 bg-amber-500/10 text-amber-600",
    failed: "border-red-500/15 bg-red-500/10 text-red-600",
    refunded: "border-slate-500/15 bg-slate-500/10 text-slate-600",
  };
  return (
    styles[normalized] ??
    "border-border bg-muted text-muted-foreground"
  );
}

function extractData<T>(response: any): T {
  return response?.data?.data ?? response?.data ?? response;
}

/* ==========================================================================
   PAGE
   ========================================================================== */

function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  /* Debounce search input */
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);
    return () => clearTimeout(timeout);
  }, [search]);

  /* ------------------------------------------------------------------------
     LOAD PAYMENTS
     ------------------------------------------------------------------------ */

  const loadPayments = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);

        const params: Record<string, string> = {};
        if (debouncedSearch) params.search = debouncedSearch;
        if (statusFilter) params.status = statusFilter;
        if (methodFilter) params.payment_method = methodFilter;
        if (dateFrom) params.date_from = dateFrom;
        if (dateTo) params.date_to = dateTo;

        const response = await api.get("/payments", { params });

        const data = extractData<
          PaginatedResponse<Payment> | Payment[]
        >(response);

        setPayments(Array.isArray(data) ? data : data?.data ?? []);
      } catch (err: any) {
        console.error("Payments loading error:", err);
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load payments.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [debouncedSearch, statusFilter, methodFilter, dateFrom, dateTo],
  );

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const activeFilterCount = useMemo(
    () =>
      [statusFilter, methodFilter, dateFrom, dateTo].filter(Boolean)
        .length,
    [statusFilter, methodFilter, dateFrom, dateTo],
  );

  const clearFilters = () => {
    setStatusFilter("");
    setMethodFilter("");
    setDateFrom("");
    setDateTo("");
  };

  const totalCollected = useMemo(
    () =>
      payments
        .filter((p) => p.status?.toLowerCase() === "completed")
        .reduce((sum, p) => sum + toNumber(p.amount), 0),
    [payments],
  );

  /* ==========================================================================
     RENDER
     ========================================================================== */

  return (
    <AppShell>
      <PageHeader
        title="Payments"
        description="Search, filter and review every payment received by your clinic."
        actions={
          <button
            type="button"
            onClick={() => loadPayments(true)}
            disabled={refreshing}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition hover:border-primary/20 hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        }
      />

      <div className="space-y-5">
        {/* SEARCH + FILTERS BAR */}
        <section className="rounded-2xl border border-border/80 bg-card p-4 shadow-soft">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by invoice #, patient or reference..."
                className="h-11 w-full rounded-xl border border-border/80 bg-background/70 pl-10 pr-3 text-sm font-medium outline-none transition-all placeholder:text-muted-foreground/40 hover:border-primary/20 focus:border-primary/60 focus:bg-background focus:ring-4 focus:ring-primary/5"
              />
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-4 text-xs font-semibold transition hover:border-primary/20 hover:bg-muted"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {filtersOpen && (
            <div className="mt-4 grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <FieldLabel>Status</FieldLabel>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border/80 bg-background/70 px-3 text-xs font-medium outline-none focus:border-primary/60"
                >
                  <option value="">All statuses</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>

              <div>
                <FieldLabel>Payment method</FieldLabel>
                <select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border/80 bg-background/70 px-3 text-xs font-medium outline-none focus:border-primary/60"
                >
                  <option value="">All methods</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank transfer</option>
                  <option value="cheque">Cheque</option>
                  <option value="insurance">Insurance</option>
                </select>
              </div>

              <div>
                <FieldLabel>From</FieldLabel>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border/80 bg-background/70 px-3 text-xs font-medium outline-none focus:border-primary/60"
                />
              </div>

              <div>
                <FieldLabel>To</FieldLabel>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border/80 bg-background/70 px-3 text-xs font-medium outline-none focus:border-primary/60"
                />
              </div>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="col-span-full text-left text-[10px] font-semibold text-primary hover:opacity-70"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </section>

        {/* SUMMARY STRIP */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-soft">
          <span className="text-[10px] font-semibold text-muted-foreground">
            {payments.length} result{payments.length !== 1 ? "s" : ""}
          </span>
          <span className="h-3 w-px bg-border" />
          <span className="text-[10px] font-semibold text-emerald-600">
            {formatMoney(totalCollected)} collected (visible results)
          </span>
        </div>

        {/* LIST */}
        <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl bg-muted/40"
                />
              ))}
            </div>
          ) : error ? (
            <div className="p-6 text-center text-xs text-red-600">
              {error}
            </div>
          ) : payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
                <CreditCard className="h-5 w-5" />
              </div>
              <h4 className="mt-3 text-xs font-semibold">
                No payments found
              </h4>
              <p className="mt-1 max-w-xs text-[10px] leading-5 text-muted-foreground">
                Try adjusting your search or filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {payments.map((payment) => (
                <button
                  key={payment.id}
                  type="button"
                  onClick={() => setSelectedPayment(payment)}
                  className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-muted/30"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-muted-foreground">
                    <CreditCard className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs font-semibold">
                        PMT-{String(payment.id).padStart(4, "0")}
                      </p>
                      <span
                        className={`hidden rounded-full border px-2 py-0.5 text-[8px] font-bold sm:inline-flex ${getStatusTone(payment.status)}`}
                      >
                        {normalizeStatus(payment.status)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[9px] text-muted-foreground">
                      {getPatientName(payment.invoice?.patient)} ·{" "}
                      {payment.invoice?.invoice_number ?? "—"} ·{" "}
                      {formatPaymentMethod(payment.payment_method)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-bold tabular-nums text-emerald-600">
                      +{formatMoney(payment.amount)}
                    </p>
                    <p className="mt-0.5 text-[9px] text-muted-foreground">
                      {formatDate(payment.paid_at ?? payment.created_at)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {selectedPayment && (
        <PaymentDetailModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      )}
    </AppShell>
  );
}

/* ==========================================================================
   PAYMENT DETAIL MODAL (with printable receipt)
   ========================================================================== */

function PaymentDetailModal({
  payment,
  onClose,
}: {
  payment: Payment;
  onClose: () => void;
}) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/65 backdrop-blur-md print:hidden"
      />

      <div
        id="payment-receipt"
        className="relative z-10 flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-card/95 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl print:max-h-none print:w-full print:max-w-full print:rounded-none print:border-0 print:bg-white print:shadow-none"
      >
        <div className="relative border-b border-border/70 px-6 py-6 print:border-b-2 print:border-black">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground print:text-black">
                Payment receipt
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight print:text-black">
                PMT-{String(payment.id).padStart(4, "0")}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-muted-foreground transition hover:border-border hover:bg-muted/70 print:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 overflow-y-auto px-6 py-6 print:overflow-visible">
          <ReceiptRow
            label="Patient"
            value={getPatientName(payment.invoice?.patient)}
          />
          <ReceiptRow
            label="Invoice"
            value={payment.invoice?.invoice_number ?? "—"}
          />
          <ReceiptRow
            label="Amount"
            value={formatMoney(payment.amount)}
            emphasis
          />
          <ReceiptRow
            label="Payment method"
            value={formatPaymentMethod(payment.payment_method)}
          />
          <ReceiptRow
            label="Status"
            value={normalizeStatus(payment.status)}
          />
          <ReceiptRow
            label="Transaction reference"
            value={payment.transaction_reference || "—"}
          />
          <ReceiptRow
            label="Paid at"
            value={formatDateTime(payment.paid_at ?? payment.created_at)}
          />
          {payment.notes && (
            <ReceiptRow label="Notes" value={payment.notes} />
          )}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-border/70 px-6 py-5 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl border border-border bg-background/70 px-4 text-xs font-semibold transition hover:bg-muted"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-[0_8px_25px_rgba(59,130,246,0.2)] transition hover:-translate-y-0.5 hover:bg-primary/90"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Print-only styles: hide everything except the receipt when printing */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #payment-receipt, #payment-receipt * { visibility: visible; }
          #payment-receipt {
            position: fixed;
            inset: 0;
          }
        }
      `}</style>
    </div>
  );
}

function ReceiptRow({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border/50 pb-3 last:border-0 print:border-b print:border-slate-300">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground print:text-black">
        {label}
      </span>
      <span
        className={`text-right text-xs font-semibold print:text-black ${emphasis ? "text-base font-bold text-primary print:text-black" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
      {children}
    </label>
  );
}
