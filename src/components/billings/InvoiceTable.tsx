import { Eye, FileText } from "lucide-react";

import type { Invoice } from "@/types/billing";

export function InvoiceTable({
  invoices,
  onSelect,
  formatMoney,
  formatDate,
  getPatientName,
  getPaidAmount,
  getRemaining,
  getStatusTone,
  normalizeStatus,
}: {
  invoices: Invoice[];
  onSelect: (invoice: Invoice) => void;
  formatMoney: (value: number) => string;
  formatDate: (value?: string | null) => string;
  getPatientName: (invoice: Invoice) => string;
  getPaidAmount: (invoice: Invoice) => number;
  getRemaining: (invoice: Invoice) => number;
  getStatusTone: (status: string) => string;
  normalizeStatus: (status: string) => string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b border-border/70 bg-muted/20">
              <Head>Invoice</Head>
              <Head>Patient</Head>
              <Head>Date</Head>
              <Head align="right">Total</Head>
              <Head align="right">Paid</Head>
              <Head align="right">Remaining</Head>
              <Head align="center">Status</Head>
              <Head align="right">Action</Head>
            </tr>
          </thead>

          <tbody className="divide-y divide-border/70">
            {invoices.map((invoice) => {
              const status =
                invoice.status?.toLowerCase() ??
                "pending";

              return (
                <tr
                  key={invoice.id}
                  className="group transition hover:bg-muted/30"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/70 bg-muted/40 text-muted-foreground group-hover:border-primary/15 group-hover:bg-primary/5 group-hover:text-primary">
                        <FileText className="h-4 w-4" />
                      </div>

                      <span className="text-xs font-bold">
                        {invoice.invoice_number}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-xs font-medium">
                      {getPatientName(invoice)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-[10px] text-muted-foreground">
                      {formatDate(
                        invoice.issued_at ??
                          invoice.created_at,
                      )}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <span className="text-xs font-bold">
                      {formatMoney(
                        Number(invoice.total),
                      )}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <span className="text-xs font-semibold text-emerald-600">
                      {formatMoney(
                        getPaidAmount(invoice),
                      )}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <span className="text-xs font-semibold">
                      {formatMoney(
                        getRemaining(invoice),
                      )}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-[8px] font-bold ${getStatusTone(
                        status,
                      )}`}
                    >
                      {normalizeStatus(
                        status,
                      )}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onSelect(invoice)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[9px] font-semibold transition hover:border-primary/20 hover:bg-muted"
                    >
                      <Eye className="h-3 w-3" />
                      View
                    </button>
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