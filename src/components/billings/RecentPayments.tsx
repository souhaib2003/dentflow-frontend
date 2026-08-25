import { CreditCard, Plus } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

import type {
  Invoice,
  Payment,
} from "@/types/billing";

import { BillingEmptyState } from "./BillingEmptyState";

type RecentPaymentsProps = {
  payments: Payment[];
  invoices: Invoice[];

  onCreate: () => void;

  formatMoney: (value: number) => string;

  formatDate: (value?: string | null) => string;

  getPatientName: (invoice: Invoice) => string;

  formatPaymentMethod: (
    value?: string | null,
  ) => string;

  normalizeStatus: (value: string) => string;
};

export function RecentPayments({
  payments,
  invoices,
  onCreate,
  formatMoney,
  formatDate,
  getPatientName,
  formatPaymentMethod,
  normalizeStatus,
}: RecentPaymentsProps) {
  const navigate = useNavigate();

  return (
    <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Recent payments
          </h3>

          <p className="mt-0.5 text-[10px] text-muted-foreground">
            Latest payments received
          </p>
        </div>

        <span className="rounded-full border border-border bg-muted/50 px-2 py-1 text-[8px] font-bold text-muted-foreground">
          {payments.length}
        </span>
      </div>

      {/* EMPTY */}
      {payments.length === 0 ? (
        <>
          <BillingEmptyState
            icon={CreditCard}
            title="No payments yet"
            description="Recorded payments will appear here."
          />

          <div className="px-5 pb-5 text-center">
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Record payment
            </button>
          </div>
        </>
      ) : (
        /* PAYMENTS */
        <div className="divide-y divide-border/70">
          {payments.map((payment) => {
            const invoice = invoices.find(
              (item) =>
                item.id === payment.invoice_id,
            );

            const paymentStatus =
              payment.status?.toLowerCase();

            const successful =
              !paymentStatus ||
              [
                "completed",
                "paid",
                "success",
              ].includes(paymentStatus);

            const patientName = invoice
              ? getPatientName(invoice)
              : "Unknown patient";

            return (
              <button
                key={payment.id}
                type="button"
                onClick={() => {
                  navigate({
                    to: "/payments/$paymentId",
                    params: {
                      paymentId: String(
                        payment.id,
                      ),
                    },
                  });
                }}
                className="group flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-muted/30"
              >
                {/* ICON */}
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                    successful
                      ? "border-emerald-500/10 bg-emerald-500/5 text-emerald-600 group-hover:border-emerald-500/20 group-hover:bg-emerald-500/10"
                      : "border-border/60 bg-muted/50 text-muted-foreground"
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                </div>

                {/* INFO */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-foreground">
                    PMT-
                    {String(payment.id).padStart(
                      4,
                      "0",
                    )}
                  </p>

                  <p className="mt-0.5 truncate text-[9px] text-muted-foreground">
                    {patientName}
                    {" · "}
                    {formatPaymentMethod(
                      payment.payment_method,
                    )}
                  </p>

                  <p className="mt-0.5 text-[9px] text-muted-foreground">
                    {formatDate(
                      payment.paid_at ??
                        payment.payment_date ??
                        payment.date ??
                        payment.created_at,
                    )}
                  </p>
                </div>

                {/* AMOUNT */}
                <div className="text-right">
                  <p
                    className={`text-xs font-bold ${
                      successful
                        ? "text-emerald-600"
                        : "text-foreground"
                    }`}
                  >
                    {successful ? "+" : ""}
                    {formatMoney(
                      Number(payment.amount) || 0,
                    )}
                  </p>

                  <span
                    className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[8px] font-bold ${
                      successful
                        ? "border-emerald-500/10 bg-emerald-500/10 text-emerald-600"
                        : "border-amber-500/10 bg-amber-500/10 text-amber-600"
                    }`}
                  >
                    {normalizeStatus(
                      payment.status ?? "pending",
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}