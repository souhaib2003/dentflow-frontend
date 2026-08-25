import {
  createFileRoute,
  useNavigate,
} from "@tanstack/react-router";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Receipt,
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
  "/payments_/$paymentId",
)({
  component: PaymentDetailsPage,

  head: () => ({
    meta: [
      {
        title: "Payment Details — DentFlow",
      },
      {
        name: "description",
        content:
          "View payment details, invoice information and transaction history.",
      },
    ],
  }),
});

/* ============================================================================
   TYPES
============================================================================ */

type PaymentWithRelations = Payment & {
  patient?: Patient | null;
  invoice?: Invoice | null;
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

  return Number.isFinite(parsed)
    ? parsed
    : 0;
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
  if (!value) {
    return "—";
  }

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
  if (!value) {
    return "—";
  }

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
  if (!value) {
    return "Pending";
  }

  return value
    .replace(/_/g, " ")
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase(),
    );
}

function getStatusStyles(
  status?: string | null,
): string {
  switch (
    (status ?? "").toLowerCase()
  ) {
    case "completed":
    case "paid":
    case "success":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600";

    case "pending":
      return "border-amber-500/20 bg-amber-500/10 text-amber-600";

    case "failed":
    case "cancelled":
    case "canceled":
      return "border-red-500/20 bg-red-500/10 text-red-600";

    case "refunded":
      return "border-violet-500/20 bg-violet-500/10 text-violet-600";

    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function getPaymentMethodLabel(
  value?: string | null,
): string {
  if (!value) {
    return "Unknown";
  }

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

function getPatientName(
  patient?: Patient | null,
  fallback = "Unknown patient",
): string {
  if (!patient) {
    return fallback;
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

  return fullName || fallback;
}

/* ============================================================================
   PAGE
============================================================================ */

function PaymentDetailsPage() {
  const { paymentId } =
    Route.useParams();

  const navigate =
    useNavigate();

  const [
    payment,
    setPayment,
  ] = useState<
    PaymentWithRelations | null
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
     LOAD PAYMENT
  ========================================================================== */

  const loadPayment =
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
              `/payments/${paymentId}`,
            );

          const data =
            response?.data?.data ??
            response?.data ??
            null;

          if (!data) {
            throw new Error(
              "Payment not found.",
            );
          }

          setPayment(data);
        } catch (err) {
          console.error(
            "Failed to load payment:",
            err,
          );

          setError(
            "Unable to load this payment.",
          );
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [paymentId],
    );

  useEffect(() => {
    loadPayment();
  }, [loadPayment]);

  /* ==========================================================================
     PAYMENT DATA
  ========================================================================== */

  const paymentAmount =
    useMemo(() => {
      return toNumber(
        payment?.amount,
      );
    }, [payment]);

  const paymentStatus =
    useMemo(() => {
      return normalizeStatus(
        payment?.status,
      );
    }, [payment]);

  const paymentMethod =
    useMemo(() => {
      return getPaymentMethodLabel(
        payment?.payment_method,
      );
    }, [payment]);

  const paymentDate =
    payment?.paid_at ??
    payment?.payment_date ??
    payment?.date ??
    payment?.created_at ??
    null;

  const patientName =
    getPatientName(
      payment?.patient,
    );

  const invoice =
    payment?.invoice ?? null;

  const invoiceNumber =
    invoice?.invoice_number ||
    (invoice?.id
      ? `INV-${invoice.id}`
      : null);

  const isSuccessful =
    [
      "completed",
      "paid",
      "success",
    ].includes(
      (payment?.status ?? "")
        .toLowerCase(),
    );

  /* ==========================================================================
     LOADING
  ========================================================================== */

  if (loading) {
    return (
      <AppShell>
        <PageHeader
          title="Payment"
          description="Loading payment details..."
        />

        <div className="space-y-6">
          <div className="h-32 animate-pulse rounded-2xl border border-border bg-card" />

          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />

            <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />
          </div>
        </div>
      </AppShell>
    );
  }

  /* ==========================================================================
     ERROR
  ========================================================================== */

  if (
    error ||
    !payment
  ) {
    return (
      <AppShell>
        <PageHeader
          title="Payment"
          description="Payment details"
        />

        <div className="flex min-h-[420px] items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
              <CreditCard className="h-5 w-5" />
            </div>

            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Payment not found
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {error ??
                "We couldn't find this payment."}
            </p>

            <div className="mt-6 flex justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  navigate({
                    to: "/billing",
                  })
                }
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition hover:bg-muted"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Billing
              </button>

              <button
                type="button"
                onClick={() =>
                  loadPayment(true)
                }
                className="inline-flex h-9 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  /* ==========================================================================
     PAYMENT NUMBER
  ========================================================================== */

  const paymentNumber = `PMT-${String(
    payment.id,
  ).padStart(4, "0")}`;

  /* ==========================================================================
     RENDER
  ========================================================================== */

  return (
    <AppShell>
      <PageHeader
        title={paymentNumber}
        description="Payment details and transaction information"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                navigate({
                  to: "/billing",
                })
              }
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-sm transition hover:bg-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            <button
              type="button"
              onClick={() =>
                loadPayment(true)
              }
              disabled={refreshing}
              title="Refresh payment"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition hover:bg-muted disabled:opacity-50"
            >
              <Clock3
                className={
                  refreshing
                    ? "h-3.5 w-3.5 animate-spin"
                    : "h-3.5 w-3.5"
                }
              />
            </button>
          </div>
        }
      />

      <div className="space-y-6">
        {/* ==================================================================
            HERO
        ================================================================== */}

        <section className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />

          <div className="relative border-b border-border p-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <CreditCard className="h-6 w-6" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight text-foreground">
                      {paymentNumber}
                    </h1>

                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusStyles(
                        payment.status,
                      )}`}
                    >
                      {paymentStatus}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Payment received via{" "}
                    <span className="font-medium text-foreground">
                      {paymentMethod}
                    </span>
                  </p>
                </div>
              </div>

              <div className="text-left lg:text-right">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Amount received
                </p>

                <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
                  {formatMoney(
                    paymentAmount,
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* QUICK INFO */}

          <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-5">
              <div className="flex items-center gap-2 text-muted-foreground">
                <UserRound className="h-4 w-4" />

                <span className="text-xs font-medium uppercase tracking-wider">
                  Patient
                </span>
              </div>

              <p className="mt-2 truncate text-sm font-semibold text-foreground">
                {patientName}
              </p>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarDays className="h-4 w-4" />

                <span className="text-xs font-medium uppercase tracking-wider">
                  Payment date
                </span>
              </div>

              <p className="mt-2 text-sm font-semibold text-foreground">
                {formatDate(paymentDate)}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {formatDateTime(
                  paymentDate,
                )}
              </p>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 text-muted-foreground">
                <WalletCards className="h-4 w-4" />

                <span className="text-xs font-medium uppercase tracking-wider">
                  Method
                </span>
              </div>

              <p className="mt-2 text-sm font-semibold text-foreground">
                {paymentMethod}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Payment method
              </p>
            </div>
          </div>
        </section>

        {/* ==================================================================
            MAIN GRID
        ================================================================== */}

        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          {/* PAYMENT SUMMARY */}

          <section className="rounded-2xl border border-border bg-card shadow-sm">
            <div className="border-b border-border px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Payment summary
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Transaction overview
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-5">
                {/* AMOUNT */}

                <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/5 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Amount
                      </p>

                      <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                        {formatMoney(
                          paymentAmount,
                        )}
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                      <CreditCard className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                {/* DETAILS */}

                <div className="divide-y divide-border rounded-xl border border-border">
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <span className="text-sm text-muted-foreground">
                      Status
                    </span>

                    <span
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusStyles(
                        payment.status,
                      )}`}
                    >
                      {paymentStatus}
                    </span>
                  </div>

                  <div className="flex items-center justify-between px-4 py-3.5">
                    <span className="text-sm text-muted-foreground">
                      Payment method
                    </span>

                    <span className="text-sm font-semibold text-foreground">
                      {paymentMethod}
                    </span>
                  </div>

                  <div className="flex items-center justify-between px-4 py-3.5">
                    <span className="text-sm text-muted-foreground">
                      Payment date
                    </span>

                    <span className="text-sm font-semibold text-foreground">
                      {formatDate(
                        paymentDate,
                      )}
                    </span>
                  </div>

                  {payment.transaction_reference && (
                    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                      <span className="text-sm text-muted-foreground">
                        Transaction reference
                      </span>

                      <span className="max-w-[60%] truncate text-right text-sm font-semibold text-foreground">
                        {
                          payment.transaction_reference
                        }
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* PATIENT */}

          <section className="rounded-2xl border border-border bg-card shadow-sm">
            <div className="border-b border-border px-6 py-5">
              <h2 className="text-sm font-semibold text-foreground">
                Patient
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Payment recipient
              </p>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-foreground">
                    {patientName}
                  </p>

                  {payment.patient?.id && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Patient #
                      {
                        payment.patient.id
                      }
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    First name
                  </p>

                  <p className="mt-1 text-sm font-medium text-foreground">
                    {payment.patient
                      ?.first_name ??
                      "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Last name
                  </p>

                  <p className="mt-1 text-sm font-medium text-foreground">
                    {payment.patient
                      ?.last_name ??
                      "—"}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ==================================================================
            INVOICE
        ================================================================== */}

        {invoice && (
          <section className="rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex flex-col gap-4 border-b border-border px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Related invoice
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Invoice associated with this payment
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!invoice.id) {
                    return;
                  }

                 navigate({
  to: "/invoices/$invoiceId",
  params: {
    invoiceId: String(invoice.id),
  },
});
                }}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition hover:border-primary/20 hover:bg-muted"
              >
                <Receipt className="h-3.5 w-3.5" />
                View invoice
              </button>
            </div>

            <div className="grid gap-4 p-6 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <FileText className="h-4 w-4" />

                  <span className="text-[11px] font-medium uppercase tracking-wider">
                    Invoice
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-foreground">
                  {invoiceNumber ??
                    "—"}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Invoice total
                </p>

                <p className="mt-2 text-sm font-semibold text-foreground">
                  {formatMoney(
                    invoice.total,
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Invoice status
                </p>

                <p className="mt-2 text-sm font-semibold text-foreground">
                  {normalizeStatus(
                    invoice.status,
                  )}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ==================================================================
            NOTES
        ================================================================== */}

        {payment.notes && (
          <section className="rounded-2xl border border-border bg-card shadow-sm">
            <div className="border-b border-border px-6 py-5">
              <h2 className="text-sm font-semibold text-foreground">
                Notes
              </h2>
            </div>

            <div className="px-6 py-5">
              <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                {payment.notes}
              </p>
            </div>
          </section>
        )}

        {/* ==================================================================
            TRANSACTION INFORMATION
        ================================================================== */}

        <section className="rounded-2xl border border-border bg-card shadow-sm">
          <div className="border-b border-border px-6 py-5">
            <h2 className="text-sm font-semibold text-foreground">
              Transaction information
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Payment metadata and timestamps
            </p>
          </div>

          <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-card p-5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Payment ID
              </p>

              <p className="mt-2 text-sm font-semibold text-foreground">
                #{payment.id}
              </p>
            </div>

            <div className="bg-card p-5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Created
              </p>

              <p className="mt-2 text-sm font-semibold text-foreground">
                {formatDateTime(
                  payment.created_at,
                )}
              </p>
            </div>

            <div className="bg-card p-5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Paid at
              </p>

              <p className="mt-2 text-sm font-semibold text-foreground">
                {formatDateTime(
                  payment.paid_at ??
                    payment.payment_date ??
                    payment.date,
                )}
              </p>
            </div>

            <div className="bg-card p-5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Reference
              </p>

              <p className="mt-2 truncate text-sm font-semibold text-foreground">
                {payment.transaction_reference ??
                  "—"}
              </p>
            </div>
          </div>
        </section>

        {/* ==================================================================
            SUCCESS BANNER
        ================================================================== */}

        {isSuccessful && (
          <div className="flex items-center gap-4 rounded-2xl border border-emerald-500/15 bg-emerald-500/5 px-5 py-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground">
                Payment successfully recorded
              </p>

              <p className="mt-0.5 text-xs text-muted-foreground">
                This transaction has been successfully registered in DentFlow.
              </p>
            </div>
          </div>
        )}

        {/* ==================================================================
            FOOTER
        ================================================================== */}

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Payment created
            </p>

            <p className="mt-1 text-sm font-semibold text-foreground">
              {formatDateTime(
                payment.created_at,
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
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Billing
          </button>
        </div>
      </div>
    </AppShell>
  );
}