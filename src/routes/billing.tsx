import {
  createFileRoute,
  useNavigate,
} from "@tanstack/react-router";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Plus,
  Receipt,
  RefreshCw,
} from "lucide-react";

import {
  AppShell,
  PageHeader,
} from "@/components/dental/AppShell";

import { BillingHero } from "@/components/billings/BillingHero";
import { BillingKpis } from "@/components/billings/BillingKpis";
import { FinancialSummaryCard } from "@/components/billings/FinancialSummaryCard";
import { InsuranceCard } from "@/components/billings/InsuranceCard";
import { RecentInvoices } from "@/components/billings/RecentInvoices";
import { RecentPayments } from "@/components/billings/RecentPayments";
import { PaymentPerformance } from "@/components/billings/PaymentPerformance";
import { BillingSkeleton } from "@/components/billings/BillingSkeleton";
import { NewInvoiceModal } from "@/components/billings/NewInvoiceModal";
import { RecordPaymentModal } from "@/components/billings/RecordPaymentModal";

import api from "@/lib/api";

import type {
  Invoice,
  Patient,
  Payment,
} from "@/types/billing";

/* ============================================================================
   ROUTE
============================================================================ */

export const Route = createFileRoute("/billing")({
  head: () => ({
    meta: [
      {
        title: "Billing — DentFlow",
      },
      {
        name: "description",
        content:
          "Manage invoices, payments and your clinic's financial activity.",
      },
    ],
  }),

  component: BillingPage,
});

/* ============================================================================
   HELPERS
============================================================================ */

function formatMoney(value: number): string {
  return `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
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

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function getPatientName(
  invoice: Invoice,
): string {
  const patient = invoice.patient;

  if (!patient) {
    return invoice.patient_id
      ? `Patient #${invoice.patient_id}`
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
    `Patient #${patient.id}`
  );
}

function getStatusTone(
  status: string,
): string {
  switch (status.toLowerCase()) {
    case "paid":
      return "border-emerald-500/15 bg-emerald-500/10 text-emerald-600";

    case "overdue":
      return "border-red-500/15 bg-red-500/10 text-red-600";

    case "pending":
    case "sent":
    case "issued":
    case "unpaid":
      return "border-amber-500/15 bg-amber-500/10 text-amber-600";

    case "draft":
      return "border-slate-500/15 bg-slate-500/10 text-slate-500";

    case "cancelled":
    case "canceled":
      return "border-slate-500/15 bg-slate-500/10 text-slate-500";

    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function normalizeStatus(
  status: string,
): string {
  if (!status) {
    return "Pending";
  }

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatPaymentMethod(
  value?: string | null,
): string {
  if (!value) {
    return "Unknown";
  }

  const methods: Record<string, string> = {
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
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase(),
      )
  );
}

/* ============================================================================
   PAGE
============================================================================ */

function BillingPage() {
  const navigate = useNavigate();

  /* ==========================================================================
     STATE
  ========================================================================== */

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [patients, setPatients] =
    useState<Patient[]>([]);

  const [invoices, setInvoices] =
    useState<Invoice[]>([]);

  const [payments, setPayments] =
    useState<Payment[]>([]);

  const [
    invoiceModalOpen,
    setInvoiceModalOpen,
  ] = useState(false);

  const [
    paymentModalOpen,
    setPaymentModalOpen,
  ] = useState(false);

  /* ==========================================================================
     LOAD BILLING DATA
  ========================================================================== */

  const loadBilling = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const [
          patientsResponse,
          invoicesResponse,
          paymentsResponse,
        ] = await Promise.all([
          api.get("/patients"),
          api.get("/invoices"),
          api.get("/payments"),
        ]);

        const patientsData =
          patientsResponse?.data?.data ??
          patientsResponse?.data ??
          [];

        const invoicesData =
          invoicesResponse?.data?.data ??
          invoicesResponse?.data ??
          [];

        const paymentsData =
          paymentsResponse?.data?.data ??
          paymentsResponse?.data ??
          [];

        setPatients(
          Array.isArray(patientsData)
            ? patientsData
            : [],
        );

        setInvoices(
          Array.isArray(invoicesData)
            ? invoicesData
            : [],
        );

        setPayments(
          Array.isArray(paymentsData)
            ? paymentsData
            : [],
        );
      } catch (error) {
        console.error(
          "Failed to load billing data:",
          error,
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  /* ==========================================================================
     INITIAL LOAD
  ========================================================================== */

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  /* ==========================================================================
     INVOICE HELPERS
  ========================================================================== */

  const getInvoiceTotal =
    useCallback(
      (invoice: Invoice) => {
        return (
          Number(invoice.total ?? 0) ||
          0
        );
      },
      [],
    );

  const getInvoicePaid =
    useCallback(
      (invoice: Invoice) => {
        /*
         * Backend may already return paid / paid_amount.
         */

        if (
          invoice.paid !== undefined &&
          invoice.paid !== null
        ) {
          return (
            Number(invoice.paid) || 0
          );
        }

        if (
          invoice.paid_amount !==
            undefined &&
          invoice.paid_amount !== null
        ) {
          return (
            Number(
              invoice.paid_amount,
            ) || 0
          );
        }

        /*
         * Fallback:
         * Calculate paid amount from invoice payments.
         */

        return (
          invoice.payments?.reduce(
            (sum, payment) => {
              const status =
                payment.status?.toLowerCase();

              if (
                [
                  "completed",
                  "paid",
                  "success",
                ].includes(status)
              ) {
                return (
                  sum +
                  (Number(
                    payment.amount,
                  ) || 0)
                );
              }

              return sum;
            },
            0,
          ) ?? 0
        );
      },
      [],
    );

  const getInvoiceStatus =
    useCallback(
      (invoice: Invoice) => {
        return String(
          invoice.status ?? "",
        ).toLowerCase();
      },
      [],
    );

  /*
   * IMPORTANT:
   * Remaining balance = invoice total - amount already paid.
   */

  const getInvoiceRemaining =
    useCallback(
      (invoice: Invoice) => {
        const total =
          getInvoiceTotal(invoice);

        const paid =
          getInvoicePaid(invoice);

        return Math.max(
          total - paid,
          0,
        );
      },
      [
        getInvoiceTotal,
        getInvoicePaid,
      ],
    );

  /* ==========================================================================
     PAYABLE INVOICES
  ========================================================================== */

  /*
   * Only these invoices can receive a payment.
   *
   * Draft       ❌
   * Cancelled   ❌
   * Paid        ❌ when remaining = 0
   *
   * Sent        ✅
   * Issued      ✅
   * Pending     ✅
   * Unpaid      ✅
   * Overdue     ✅
   */

  const payableInvoices = useMemo(() => {
    return invoices.filter(
      (invoice) => {
        const status =
          getInvoiceStatus(invoice);

        const remaining =
          getInvoiceRemaining(invoice);

        /*
         * Never allow payment on draft invoices.
         */

        if (status === "draft") {
          return false;
        }

        /*
         * Never allow payment on cancelled invoices.
         */

        if (
          status === "cancelled" ||
          status === "canceled"
        ) {
          return false;
        }

        /*
         * No remaining balance = nothing to pay.
         */

        if (remaining <= 0) {
          return false;
        }

        /*
         * Invoice must be issued / active.
         */

        return [
          "pending",
          "sent",
          "issued",
          "unpaid",
          "overdue",
        ].includes(status);
      },
    );
  }, [
    invoices,
    getInvoiceStatus,
    getInvoiceRemaining,
  ]);

  /* ==========================================================================
     FINANCIAL CALCULATIONS
  ========================================================================== */

  const financialData = useMemo(() => {
    let totalInvoiced = 0;
    let collected = 0;

    let paidInvoiceCount = 0;
    let pendingInvoiceCount = 0;
    let overdueInvoiceCount = 0;

    invoices.forEach((invoice) => {
      const total =
        getInvoiceTotal(invoice);

      const paid =
        getInvoicePaid(invoice);

      totalInvoiced += total;

      const status =
        getInvoiceStatus(invoice);

      /*
       * Draft invoices are not treated as collected.
       */

      if (
        status === "paid" ||
        paid >= total
      ) {
        paidInvoiceCount++;
      } else if (
        status === "overdue"
      ) {
        overdueInvoiceCount++;
      } else if (
        [
          "pending",
          "sent",
          "issued",
          "unpaid",
          "draft",
        ].includes(status)
      ) {
        pendingInvoiceCount++;
      }
    });

    /*
     * Calculate collected amount from payments.
     */

    payments.forEach((payment) => {
      const status =
        payment.status?.toLowerCase();

      if (
        !status ||
        [
          "completed",
          "paid",
          "success",
        ].includes(status)
      ) {
        collected +=
          Number(
            payment.amount ?? 0,
          ) || 0;
      }
    });

    const outstanding = Math.max(
      totalInvoiced - collected,
      0,
    );

    /*
     * Pending amount.
     *
     * Use remaining amount rather than full invoice total
     * so partial payments are handled correctly.
     */

    const pending = invoices
      .filter((invoice) => {
        const status =
          getInvoiceStatus(invoice);

        return [
          "pending",
          "sent",
          "issued",
          "unpaid",
          "draft",
        ].includes(status);
      })
      .reduce(
        (sum, invoice) =>
          sum +
          getInvoiceRemaining(invoice),
        0,
      );

    /*
     * Overdue amount.
     */

    const overdue = invoices
      .filter(
        (invoice) =>
          getInvoiceStatus(invoice) ===
          "overdue",
      )
      .reduce(
        (sum, invoice) =>
          sum +
          getInvoiceRemaining(invoice),
        0,
      );

    const collectionRate =
      totalInvoiced > 0
        ? Math.min(
            (collected /
              totalInvoiced) *
              100,
            100,
          )
        : 0;

    return {
      totalInvoiced,
      collected,
      outstanding,
      pending,
      overdue,
      paidInvoiceCount,
      pendingInvoiceCount,
      overdueInvoiceCount,
      collectionRate,
    };
  }, [
    invoices,
    payments,
    getInvoiceTotal,
    getInvoicePaid,
    getInvoiceStatus,
    getInvoiceRemaining,
  ]);

  /* ==========================================================================
     RECENT INVOICES
  ========================================================================== */

  const recentInvoices = useMemo(() => {
    return [...invoices]
      .sort((a, b) => {
        const dateA = new Date(
          a.created_at ??
            a.issued_at ??
            0,
        ).getTime();

        const dateB = new Date(
          b.created_at ??
            b.issued_at ??
            0,
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [invoices]);

  /* ==========================================================================
     RECENT PAYMENTS
  ========================================================================== */

  const recentPayments = useMemo(() => {
    return [...payments]
      .sort((a, b) => {
        const dateA = new Date(
          a.created_at ??
            a.paid_at ??
            0,
        ).getTime();

        const dateB = new Date(
          b.created_at ??
            b.paid_at ??
            0,
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [payments]);

  /* ==========================================================================
     LOADING
  ========================================================================== */

  if (loading) {
    return (
      <AppShell>
        <PageHeader
          title="Billing"
          description="Manage invoices, payments and your clinic's financial activity."
        />

        <BillingSkeleton />
      </AppShell>
    );
  }

  /* ==========================================================================
     RENDER
  ========================================================================== */

  return (
    <AppShell>
      <PageHeader
        title="Billing"
        description="Manage invoices, payments and your clinic's financial activity."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* ================================================================
                NEW INVOICE
            ================================================================ */}

            <button
              type="button"
              onClick={() =>
                setInvoiceModalOpen(
                  true,
                )
              }
              className="
                inline-flex
                h-9
                items-center
                gap-1.5
                rounded-xl
                border
                border-border
                bg-card
                px-3.5
                text-xs
                font-semibold
                text-foreground
                shadow-sm
                transition
                hover:border-primary/20
                hover:bg-muted
              "
            >
              <Receipt className="h-3.5 w-3.5" />

              New Invoice
            </button>

            {/* ================================================================
                RECORD PAYMENT
            ================================================================ */}

            <button
              type="button"
              onClick={() =>
                setPaymentModalOpen(
                  true,
                )
              }
              className="
                inline-flex
                h-9
                items-center
                gap-1.5
                rounded-xl
                bg-primary
                px-3.5
                text-xs
                font-semibold
                text-primary-foreground
                shadow-[0_8px_25px_rgba(59,130,246,0.2)]
                transition
                hover:-translate-y-0.5
                hover:bg-primary/90
              "
            >
              <Plus className="h-3.5 w-3.5" />

              Record Payment
            </button>

            {/* ================================================================
                REFRESH
            ================================================================ */}

            <button
              type="button"
              onClick={() =>
                loadBilling(true)
              }
              disabled={refreshing}
              title="Refresh billing"
              className="
                inline-flex
                h-9
                w-9
                items-center
                justify-center
                rounded-xl
                border
                border-border
                bg-card
                text-muted-foreground
                shadow-sm
                transition
                hover:border-primary/20
                hover:bg-muted
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  refreshing
                    ? "animate-spin"
                    : ""
                }`}
              />
            </button>
          </div>
        }
      />

      <div className="space-y-6">
        {/* ====================================================================
            HERO
        ==================================================================== */}

        <BillingHero
          outstanding={
            financialData.outstanding
          }
          invoiceCount={
            financialData.pendingInvoiceCount +
            financialData.overdueInvoiceCount
          }
          onCollectPayment={() =>
            setPaymentModalOpen(
              true,
            )
          }
          onNewInvoice={() =>
            setInvoiceModalOpen(
              true,
            )
          }
          onRefresh={() =>
            loadBilling(true)
          }
        />

        {/* ====================================================================
            KPIs
        ==================================================================== */}

        <BillingKpis
          totalInvoiced={
            financialData.totalInvoiced
          }
          collected={
            financialData.collected
          }
          pending={
            financialData.pending
          }
          overdue={
            financialData.overdue
          }
        />

        {/* ====================================================================
            FINANCIAL SUMMARY + INSURANCE
        ==================================================================== */}

        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <FinancialSummaryCard
            paidInvoiceCount={
              financialData.paidInvoiceCount
            }
            pendingInvoiceCount={
              financialData.pendingInvoiceCount
            }
            overdueInvoiceCount={
              financialData.overdueInvoiceCount
            }
            collectionRate={
              financialData.collectionRate
            }
            totalInvoiced={
              financialData.totalInvoiced
            }
            collected={
              financialData.collected
            }
            outstanding={
              financialData.outstanding
            }
          />

          <InsuranceCard
            invoiceCount={
              invoices.length
            }
            paymentCount={
              payments.length
            }
            collected={
              financialData.collected
            }
            outstanding={
              financialData.outstanding
            }
          />
        </div>

        {/* ====================================================================
            RECENT INVOICES + RECENT PAYMENTS
        ==================================================================== */}

        <div className="grid gap-6 xl:grid-cols-2">
          <RecentInvoices
            invoices={recentInvoices}
            onCreate={() =>
              setInvoiceModalOpen(
                true,
              )
            }
            onView={(invoice) => {
              navigate({
                to: "/invoices/$invoiceId",
                params: {
                  invoiceId:
                    String(
                      invoice.id,
                    ),
                },
              });
            }}
            formatMoney={formatMoney}
            formatDate={formatDate}
            getPatientName={
              getPatientName
            }
            getStatusTone={
              getStatusTone
            }
            normalizeStatus={
              normalizeStatus
            }
          />

          <RecentPayments
            payments={recentPayments}
            invoices={invoices}
            onCreate={() =>
              setPaymentModalOpen(
                true,
              )
            }
            formatMoney={formatMoney}
            formatDate={formatDate}
            getPatientName={
              getPatientName
            }
            formatPaymentMethod={
              formatPaymentMethod
            }
            normalizeStatus={
              normalizeStatus
            }
          />
        </div>

        {/* ====================================================================
            PAYMENT PERFORMANCE
        ==================================================================== */}

        <PaymentPerformance
          collectionRate={
            financialData.collectionRate
          }
        />
      </div>

      {/* ======================================================================
          NEW INVOICE MODAL
      ====================================================================== */}

      {invoiceModalOpen && (
        <NewInvoiceModal
          patients={patients}
          onClose={() =>
            setInvoiceModalOpen(
              false,
            )
          }
          onSuccess={() => {
            setInvoiceModalOpen(
              false,
            );

            loadBilling(true);
          }}
        />
      )}

      {/* ======================================================================
          RECORD PAYMENT MODAL
      ====================================================================== */}

      {paymentModalOpen && (
        <RecordPaymentModal
          /*
           * IMPORTANT:
           * Do NOT send all invoices here.
           *
           * payableInvoices contains only:
           * - sent
           * - issued
           * - pending
           * - unpaid
           * - overdue
           *
           * with remaining balance > 0.
           */
          invoices={payableInvoices}
          onClose={() =>
            setPaymentModalOpen(
              false,
            )
          }
          onSuccess={() => {
            setPaymentModalOpen(
              false,
            );

            loadBilling(true);
          }}
        />
      )}
    </AppShell>
  );
}