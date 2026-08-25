import {
  createFileRoute,
  useNavigate,
} from "@tanstack/react-router";

import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  CreditCard,
  Download,
  FileText,
  Mail,
  MoreHorizontal,
  Pencil,
  Receipt,
  RefreshCw,
  Send,
  UserRound,
  WalletCards,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AppShell,
  PageHeader,
} from "@/components/dental/AppShell";

import api from "@/lib/api";

import type {
  Invoice,
  Payment,
  Patient,
} from "@/types/billing";

/* ============================================================================
   ROUTE
============================================================================ */

export const Route = createFileRoute(
  "/invoices_/$invoiceId",
)({
  component: InvoiceDetailsPage,

  head: () => ({
    meta: [
      {
        title: "Invoice Details — DentFlow",
      },
      {
        name: "description",
        content:
          "View invoice details, treatments, payments and outstanding balance.",
      },
    ],
  }),
});

/* ============================================================================
   TYPES
============================================================================ */

type InvoiceWithRelations = Invoice & {
  patient?: Patient | null;
  payments?: Payment[] | null;

  items?: Array<{
    id?: number;
    description?: string | null;
    title?: string | null;
    quantity?: number | string | null;
    unit_price?: number | string | null;
    price?: number | string | null;
    total?: number | string | null;
    tooth_number?: number | string | null;
  }> | null;

  treatments?: Array<{
    id?: number;
    title?: string | null;
    name?: string | null;
    tooth_number?: number | string | null;
    cost?: number | string | null;
  }> | null;
};

/* ============================================================================
   HELPERS
============================================================================ */

function toNumber(value: unknown): number {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return 0;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

function formatMoney(value: unknown): string {
  return `${toNumber(value).toLocaleString(
    "fr-FR",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  )} MAD`;
}

function formatDate(
  value?: string | null,
): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "2-digit",
      year: "numeric",
    },
  );
}

function formatDateTime(
  value?: string | null,
): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString(
    "en-US",
    {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
}

function normalizeStatus(
  value?: string | null,
): string {
  if (!value) return "Pending";

  return value
    .replace(/_/g, " ")
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase(),
    );
}

function getPatientName(
  patient?: Patient | null,
  patientId?: number,
): string {
  if (!patient) {
    return patientId
      ? `Patient #${patientId}`
      : "Unknown patient";
  }

  if (patient.full_name) {
    return patient.full_name;
  }

  if (patient.name) {
    return patient.name;
  }

  const fullName = [
    patient.first_name,
    patient.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    fullName ||
    (patient.id
      ? `Patient #${patient.id}`
      : "Unknown patient")
  );
}

function getStatusStyles(
  status?: string | null,
): string {
  switch (
    (status ?? "").toLowerCase()
  ) {
    case "paid":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600";

    case "overdue":
      return "border-red-500/20 bg-red-500/10 text-red-600";

    case "pending":
    case "sent":
    case "unpaid":
      return "border-amber-500/20 bg-amber-500/10 text-amber-600";

    case "draft":
      return "border-slate-500/20 bg-slate-500/10 text-slate-600";

    case "cancelled":
    case "canceled":
      return "border-slate-500/20 bg-slate-500/10 text-slate-500";

    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function getPaymentMethodLabel(
  value?: string | null,
): string {
  if (!value) return "Unknown";

  const methods: Record<
    string,
    string
  > = {
    cash: "Cash",
    card: "Card",
    bank_transfer: "Bank transfer",
    cheque: "Cheque",
    check: "Cheque",
    insurance: "Insurance",
  };

  return (
    methods[value.toLowerCase()] ??
    value
      .replace(/_/g, " ")
      .replace(
        /\b\w/g,
        (letter) =>
          letter.toUpperCase(),
      )
  );
}

/* ============================================================================
   PAGE
============================================================================ */

function InvoiceDetailsPage() {
  const { invoiceId } =
    Route.useParams();

  const navigate =
    useNavigate();

  const [
    invoice,
    setInvoice,
  ] = useState<
    InvoiceWithRelations | null
  >(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  /* ==========================================================================
     LOAD
  ========================================================================== */

  const loadInvoice =
    useCallback(
      async (
        refresh = false,
      ) => {
        try {
          if (refresh) {
            setRefreshing(true);
          } else {
            setLoading(true);
          }

          setError(null);

          const response =
            await api.get(
              `/invoices/${invoiceId}`,
            );

          const data =
            response?.data?.data ??
            response?.data ??
            null;

          if (!data) {
            throw new Error(
              "Invoice not found.",
            );
          }

          setInvoice(data);
        } catch (err) {
          console.error(
            "Failed to load invoice:",
            err,
          );

          setError(
            "Unable to load this invoice.",
          );
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [invoiceId],
    );

  useEffect(() => {
    loadInvoice();
  }, [loadInvoice]);

  /* ==========================================================================
     TOTALS
  ========================================================================== */

  const totals = useMemo(() => {
    if (!invoice) {
      return {
        subtotal: 0,
        discount: 0,
        tax: 0,
        total: 0,
        paid: 0,
        remaining: 0,
        percentage: 0,
      };
    }

    const subtotal =
      toNumber(invoice.subtotal);

    const discount =
      toNumber(invoice.discount);

    const tax =
      toNumber(invoice.tax);

    const total =
      toNumber(invoice.total);

    const invoicePaid =
      invoice.paid !== undefined &&
      invoice.paid !== null
        ? toNumber(invoice.paid)
        : toNumber(
            invoice.paid_amount,
          );

    const paymentsTotal =
      invoice.payments?.reduce(
        (sum, payment) => {
          const status =
            payment.status?.toLowerCase();

          const successful =
            !status ||
            [
              "completed",
              "paid",
              "success",
            ].includes(status);

          if (!successful) {
            return sum;
          }

          return (
            sum +
            toNumber(
              payment.amount,
            )
          );
        },
        0,
      ) ?? 0;

    const paid =
      invoicePaid > 0
        ? invoicePaid
        : paymentsTotal;

    const remaining =
      invoice.remaining !==
        undefined &&
      invoice.remaining !== null
        ? Math.max(
            toNumber(
              invoice.remaining,
            ),
            0,
          )
        : Math.max(
            total - paid,
            0,
          );

    const percentage =
      total > 0
        ? Math.min(
            (paid / total) * 100,
            100,
          )
        : 0;

    return {
      subtotal,
      discount,
      tax,
      total,
      paid,
      remaining,
      percentage,
    };
  }, [invoice]);

  /* ==========================================================================
     PAYMENTS
  ========================================================================== */

  const payments = useMemo(() => {
    if (!invoice?.payments) {
      return [];
    }

    return [...invoice.payments].sort(
      (a, b) => {
        const dateA =
          new Date(
            a.paid_at ??
              a.payment_date ??
              a.date ??
              a.created_at ??
              0,
          ).getTime();

        const dateB =
          new Date(
            b.paid_at ??
              b.payment_date ??
              b.date ??
              b.created_at ??
              0,
          ).getTime();

        return dateB - dateA;
      },
    );
  }, [invoice]);

  /* ==========================================================================
     DATA
  ========================================================================== */

  const patientName = invoice
    ? getPatientName(
        invoice.patient,
        invoice.patient_id,
      )
    : "";

  const status =
    normalizeStatus(
      invoice?.status,
    );

  const issueDate =
    invoice?.issued_at ??
    invoice?.issue_date ??
    invoice?.created_at ??
    null;

  const invoiceNumber =
    invoice?.invoice_number ||
    `INV-${invoice?.id ?? ""}`;

  const isPaid =
    invoice?.status?.toLowerCase() ===
      "paid" ||
    totals.remaining <= 0;

  const isOverdue =
    invoice?.status?.toLowerCase() ===
    "overdue";

  /* ==========================================================================
     LOADING
  ========================================================================== */

  if (loading) {
    return (
      <AppShell>
        <PageHeader
          title="Invoice"
          description="Loading invoice details..."
        />

        <div className="space-y-6">
          <div className="h-52 animate-pulse rounded-3xl border border-border bg-card" />

          <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
            <div className="h-[520px] animate-pulse rounded-3xl border border-border bg-card" />

            <div className="h-[520px] animate-pulse rounded-3xl border border-border bg-card" />
          </div>
        </div>
      </AppShell>
    );
  }

  /* ==========================================================================
     ERROR
  ========================================================================== */

  if (error || !invoice) {
    return (
      <AppShell>
        <PageHeader
          title="Invoice"
          description="Invoice details"
        />

        <div className="flex min-h-[420px] items-center justify-center">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-600">
              <Receipt className="h-6 w-6" />
            </div>

            <h2 className="mt-5 text-lg font-semibold">
              Invoice not found
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {error ??
                "We couldn't find this invoice."}
            </p>

            <div className="mt-6 flex justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  navigate({
                    to: "/billing",
                  })
                }
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:bg-muted"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <button
                type="button"
                onClick={() =>
                  loadInvoice(true)
                }
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  /* ==========================================================================
     RENDER
  ========================================================================== */

  return (
    <AppShell>
      <PageHeader
        title={invoiceNumber}
        description="Invoice details, financial summary and payment activity"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                navigate({
                  to: "/billing",
                })
              }
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold shadow-sm transition hover:bg-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            <button
              type="button"
              onClick={() =>
                loadInvoice(true)
              }
              disabled={refreshing}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition hover:bg-muted disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  refreshing
                    ? "animate-spin"
                    : ""
                }`}
              />
            </button>

            <button
              type="button"
              className="hidden h-9 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold shadow-sm transition hover:bg-muted sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              PDF
            </button>

            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-[0_8px_25px_rgba(59,130,246,0.18)] transition hover:-translate-y-0.5 hover:bg-primary/90"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </div>
        }
      />

      <div className="space-y-6">
        {/* ==================================================================
            PREMIUM FINANCIAL HERO
        ================================================================== */}

        <section className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />

          <div className="relative p-6 lg:p-8">
            <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                    <Receipt className="h-3 w-3" />
                    Invoice
                  </span>

                  <span
                    className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${getStatusStyles(
                      invoice.status,
                    )}`}
                  >
                    {status}
                  </span>

                  {isOverdue && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/15 bg-red-500/5 px-2.5 py-1 text-[11px] font-bold text-red-600">
                      <Clock3 className="h-3 w-3" />
                      Payment overdue
                    </span>
                  )}
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {invoiceNumber}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  <span>
                    Issued{" "}
                    {formatDate(
                      issueDate,
                    )}
                  </span>

                  <span className="hidden sm:inline">
                    •
                  </span>

                  <span>
                    Due{" "}
                    {formatDate(
                      invoice.due_date,
                    )}
                  </span>
                </div>
              </div>

              <div className="xl:min-w-[280px] xl:text-right">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Outstanding balance
                </p>

                <p
                  className={`mt-1 text-3xl font-bold tracking-tight ${
                    isPaid
                      ? "text-emerald-600"
                      : isOverdue
                        ? "text-red-600"
                        : "text-foreground"
                  }`}
                >
                  {formatMoney(
                    totals.remaining,
                  )}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  of{" "}
                  {formatMoney(
                    totals.total,
                  )}{" "}
                  total
                </p>
              </div>
            </div>

            {/* Progress */}

            <div className="mt-8">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-muted-foreground">
                  Payment progress
                </span>

                <span className="font-bold text-foreground">
                  {Math.round(
                    totals.percentage,
                  )}
                  %
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all ${
                    isPaid
                      ? "bg-emerald-500"
                      : "bg-primary"
                  }`}
                  style={{
                    width: `${totals.percentage}%`,
                  }}
                />
              </div>
            </div>

            {/* Metrics */}

            <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-2xl border border-border bg-muted/30 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Total
                </p>

                <p className="mt-1 text-base font-bold">
                  {formatMoney(
                    totals.total,
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/5 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600/80">
                  Paid
                </p>

                <p className="mt-1 text-base font-bold text-emerald-600">
                  {formatMoney(
                    totals.paid,
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-500/15 bg-amber-500/5 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600/80">
                  Remaining
                </p>

                <p className="mt-1 text-base font-bold text-amber-600">
                  {formatMoney(
                    totals.remaining,
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/30 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Due date
                </p>

                <p className="mt-1 text-sm font-bold">
                  {formatDate(
                    invoice.due_date,
                  )}
                </p>
              </div>
            </div>

            {/* Primary Action */}

            {!isPaid && (
              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground shadow-[0_10px_30px_rgba(59,130,246,0.2)] transition hover:-translate-y-0.5 hover:bg-primary/90"
                >
                  <WalletCards className="h-4 w-4" />
                  Record Payment
                </button>

                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:bg-muted"
                >
                  <Mail className="h-4 w-4" />
                  Send Reminder
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ==================================================================
            MAIN GRID
        ================================================================== */}

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
          {/* LEFT */}

          <div className="min-w-0 space-y-6">
            {/* Invoice Breakdown */}

            <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between border-b border-border px-6 py-5">
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    Invoice breakdown
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Financial details for this invoice
                  </p>
                </div>

                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground">
                      Subtotal
                    </span>

                    <span className="text-sm font-semibold">
                      {formatMoney(
                        totals.subtotal,
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground">
                      Discount
                    </span>

                    <span className="text-sm font-semibold">
                      {totals.discount >
                      0
                        ? `- ${formatMoney(
                            totals.discount,
                          )}`
                        : "0 MAD"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground">
                      Tax
                    </span>

                    <span className="text-sm font-semibold">
                      {formatMoney(
                        totals.tax,
                      )}
                    </span>
                  </div>

                  <div className="border-t border-border pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">
                        Total
                      </span>

                      <span className="text-xl font-bold">
                        {formatMoney(
                          totals.total,
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Dental Context */}

            {(invoice.items?.length ||
              invoice.treatments?.length) ? (
              <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                <div className="border-b border-border px-6 py-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold">
                        Treatment details
                      </h2>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Dental services included in this invoice
                      </p>
                    </div>

                    <span className="rounded-full bg-primary/5 px-2.5 py-1 text-[11px] font-bold text-primary">
                      Dental
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-border">
                  {(
                    invoice.items ??
                    invoice.treatments ??
                    []
                  ).map(
                    (item, index) => {
                      const treatment =
                        item as any;

                      const title =
                        treatment.title ??
                        treatment.description ??
                        treatment.name ??
                        `Treatment ${index + 1}`;

                      const price =
                        treatment.total ??
                        treatment.cost ??
                        treatment.price ??
                        treatment.unit_price ??
                        0;

                      return (
                        <div
                          key={
                            treatment.id ??
                            index
                          }
                          className="flex items-center justify-between gap-4 px-6 py-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary">
                              <FileText className="h-4 w-4" />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">
                                {title}
                              </p>

                              {treatment.tooth_number && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                  Tooth #
                                  {
                                    treatment.tooth_number
                                  }
                                </p>
                              )}
                            </div>
                          </div>

                          <span className="shrink-0 text-sm font-bold">
                            {formatMoney(
                              price,
                            )}
                          </span>
                        </div>
                      );
                    },
                  )}
                </div>
              </section>
            ) : null}

            {/* Payment History */}

            <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="flex flex-col gap-3 border-b border-border px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-bold">
                    Payment activity
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {payments.length}{" "}
                    {payments.length ===
                    1
                      ? "payment"
                      : "payments"}{" "}
                    recorded
                  </p>
                </div>

                <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-500/15 bg-emerald-500/5 px-3 py-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />

                  <span className="text-xs font-bold text-emerald-600">
                    {formatMoney(
                      totals.paid,
                    )}{" "}
                    paid
                  </span>
                </div>
              </div>

              {payments.length ===
              0 ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center px-6 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                    <CreditCard className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 text-sm font-bold">
                    No payments yet
                  </h3>

                  <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                    Payment activity for this invoice will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {payments.map(
                    (
                      payment,
                    ) => {
                      const paymentStatus =
                        payment.status?.toLowerCase();

                      const successful =
                        !paymentStatus ||
                        [
                          "completed",
                          "paid",
                          "success",
                        ].includes(
                          paymentStatus,
                        );

                      const paymentDate =
                        payment.paid_at ??
                        payment.payment_date ??
                        payment.date ??
                        payment.created_at ??
                        null;

                      return (
                        <div
                          key={
                            payment.id
                          }
                          className="group flex gap-4 px-6 py-5 transition hover:bg-muted/20"
                        >
                          <div className="relative flex shrink-0 flex-col items-center">
                            <div
                              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                                successful
                                  ? "bg-emerald-500/10 text-emerald-600"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {successful ? (
                                <Check className="h-4 w-4" />
                              ) : (
                                <CreditCard className="h-4 w-4" />
                              )}
                            </div>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <p className="text-sm font-bold">
                                  Payment #
                                  {
                                    payment.id
                                  }
                                </p>

                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                  <span>
                                    {getPaymentMethodLabel(
                                      payment.payment_method,
                                    )}
                                  </span>

                                  <span>
                                    •
                                  </span>

                                  <span>
                                    {formatDateTime(
                                      paymentDate,
                                    )}
                                  </span>
                                </div>

                                {payment.transaction_reference && (
                                  <p className="mt-2 text-xs text-muted-foreground">
                                    Ref:{" "}
                                    {
                                      payment.transaction_reference
                                    }
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-3">
                                <span
                                  className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                                    successful
                                      ? "border-emerald-500/15 bg-emerald-500/5 text-emerald-600"
                                      : "border-amber-500/15 bg-amber-500/5 text-amber-600"
                                  }`}
                                >
                                  {normalizeStatus(
                                    payment.status,
                                  )}
                                </span>

                                <span className="text-sm font-bold">
                                  {formatMoney(
                                    payment.amount,
                                  )}
                                </span>
                              </div>
                            </div>

                            {payment.notes && (
                              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                                {
                                  payment.notes
                                }
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              )}
            </section>

            {/* Notes */}

            {invoice.notes && (
              <section className="rounded-3xl border border-border bg-card shadow-sm">
                <div className="border-b border-border px-6 py-5">
                  <h2 className="text-sm font-bold">
                    Notes
                  </h2>
                </div>

                <div className="px-6 py-5">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                    {invoice.notes}
                  </p>
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR */}

          <aside className="space-y-6">
            {/* Patient */}

            <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="border-b border-border px-5 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold">
                      Patient
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Invoice recipient
                    </p>
                  </div>

                  <UserRound className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <UserRound className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {patientName}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Patient #
                      {
                        invoice.patient_id
                      }
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between rounded-xl bg-muted/30 px-3 py-2.5">
                    <span className="text-xs text-muted-foreground">
                      First name
                    </span>

                    <span className="text-xs font-semibold">
                      {invoice.patient
                        ?.first_name ??
                        "—"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-muted/30 px-3 py-2.5">
                    <span className="text-xs text-muted-foreground">
                      Last name
                    </span>

                    <span className="text-xs font-semibold">
                      {invoice.patient
                        ?.last_name ??
                        "—"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="mt-4 flex w-full items-center justify-between rounded-xl border border-border px-3 py-2.5 text-xs font-semibold transition hover:bg-muted"
                >
                  View patient
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>

            {/* Invoice Info */}

            <section className="rounded-3xl border border-border bg-card shadow-sm">
              <div className="border-b border-border px-5 py-5">
                <h2 className="text-sm font-bold">
                  Invoice information
                </h2>
              </div>

              <div className="space-y-4 p-5">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <FileText className="h-3.5 w-3.5" />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Invoice number
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {invoiceNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <CalendarDays className="h-3.5 w-3.5" />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Issue date
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {formatDate(
                        issueDate,
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Clock3 className="h-3.5 w-3.5" />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Due date
                    </p>

                    <p
                      className={`mt-1 text-sm font-semibold ${
                        isOverdue
                          ? "text-red-600"
                          : ""
                      }`}
                    >
                      {formatDate(
                        invoice.due_date,
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Actions */}

            <section className="rounded-3xl border border-border bg-card shadow-sm">
              <div className="border-b border-border px-5 py-5">
                <h2 className="text-sm font-bold">
                  Quick actions
                </h2>
              </div>

              <div className="space-y-2 p-4">
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl border border-border px-3 py-3 text-left text-xs font-semibold transition hover:bg-muted"
                >
                  <Download className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">
                    Download PDF
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl border border-border px-3 py-3 text-left text-xs font-semibold transition hover:bg-muted"
                >
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">
                    Email invoice
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  disabled
                  className="flex w-full items-center gap-3 rounded-xl border border-border px-3 py-3 text-left text-xs font-semibold opacity-50"
                >
                  <Pencil className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">
                    Edit invoice
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
                    Soon
                  </span>
                </button>
              </div>
            </section>

            {/* Created */}

            <div className="rounded-2xl border border-dashed border-border px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Created
              </p>

              <p className="mt-1 text-xs font-medium text-muted-foreground">
                {formatDateTime(
                  invoice.created_at,
                )}
              </p>
            </div>
          </aside>
        </div>

        {/* ==================================================================
            FOOTER
        ================================================================== */}

        <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card px-6 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">
              Invoice {invoiceNumber}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Last loaded{" "}
              {formatDateTime(
                new Date().toISOString(),
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate({
                to: "/billing",
              })
            }
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-xs font-bold transition hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Billing
          </button>
        </div>
      </div>
    </AppShell>
  );
}