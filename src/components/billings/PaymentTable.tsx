import { CreditCard } from "lucide-react";

import type {
  Invoice,
  Payment,
} from "@/types/billing";

export function PaymentTable({
  payments,
  invoices,
  formatMoney,
  formatDate,
  getPatientName,
  formatPaymentMethod,
  normalizeStatus,
}: {
  payments: Payment[];
  invoices: Invoice[];
  formatMoney: (value: number) => string;
  formatDate: (value?: string | null) => string;
  getPatientName: (invoice: Invoice) => string;
  formatPaymentMethod: (
    value?: string | null,
  ) => string;
  normalizeStatus: (value: string) => string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-border/70 bg-muted/20">
              <Head>Payment</Head>
              <Head>Patient</Head>
              <Head>Invoice</Head>
              <Head>Method</Head>
              <Head>Date</Head>
              <Head align="right">Amount</Head>
              <Head align="center">Status</Head>
            </tr>
          </thead>

          <tbody className="divide-y divide-border/70">
            {payments.map((payment) => {
              const invoice =
                invoices.find(
                  (item) =>
                    item.id ===
                    payment.invoice_id,
                );

              return (
                <tr
                  key={payment.id}
                  className="group transition hover:bg-muted/30"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/70 bg-muted/40 text-muted-foreground group-hover:border-primary/15 group-hover:bg-primary/5 group-hover:text-primary">
                        <CreditCard className="h-4 w-4" />
                      </div>

                      <span className="text-xs font-bold">
                        PMT-
                        {String(
                          payment.id,
                        ).padStart(4, "0")}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-xs font-medium">
                    {invoice
                      ? getPatientName(invoice)
                      : "Unknown patient"}
                  </td>

                  <td className="px-5 py-4 text-[10px] text-muted-foreground">
                    {invoice?.invoice_number ??
                      `#${payment.invoice_id}`}
                  </td>

                  <td className="px-5 py-4 text-[10px] text-muted-foreground">
                    {formatPaymentMethod(
                      payment.payment_method,
                    )}
                  </td>

                  <td className="px-5 py-4 text-[10px] text-muted-foreground">
                    {formatDate(
                      payment.paid_at ??
                        payment.created_at,
                    )}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <span className="text-xs font-bold text-emerald-600">
                      +
                      {formatMoney(
                        Number(payment.amount),
                      )}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <span className="inline-flex rounded-full border border-emerald-500/10 bg-emerald-500/10 px-2.5 py-1 text-[8px] font-bold text-emerald-600">
                      {normalizeStatus(
                        payment.status,
                      )}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Head({
  children,
  align = "left",
}: {
  children?: React.ReactNode;
  align?: "left" | "right" | "center";
}) {
  return (
    <th
      className={`px-5 py-3 text-${align} text-[9px] font-bold uppercase tracking-wider text-muted-foreground`}
    >
      {children}
    </th>
  );
}