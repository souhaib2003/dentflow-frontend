import {
  FileText,
  Plus,
} from "lucide-react";

import type { Invoice } from "@/types/billing";

import { BillingEmptyState } from "./BillingEmptyState";

type RecentInvoicesProps = {
  invoices: Invoice[];

  onCreate: () => void;

  onView?: (invoice: Invoice) => void;

  formatMoney: (value: number) => string;

  formatDate: (
    value?: string | null,
  ) => string;

  getPatientName: (
    invoice: Invoice,
  ) => string;

  getStatusTone: (
    status: string,
  ) => string;

  normalizeStatus: (
    status: string,
  ) => string;
};

export function RecentInvoices({
  invoices,
  onCreate,
  onView,
  formatMoney,
  formatDate,
  getPatientName,
  getStatusTone,
  normalizeStatus,
}: RecentInvoicesProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
      <Header
        title="Recent invoices"
        description="Latest billing activity"
        count={invoices.length}
      />

      {invoices.length === 0 ? (
        <>
          <BillingEmptyState
            icon={FileText}
            title="No invoices yet"
            description="Create your first invoice to start tracking billing."
          />

          <div className="px-5 pb-5 text-center">
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Create invoice
            </button>
          </div>
        </>
      ) : (
        <div className="divide-y divide-border/70">
          {invoices.map((invoice) => {
            const status =
              invoice.status?.toLowerCase() ??
              "pending";

            return (
              <button
                key={invoice.id}
                type="button"
                onClick={() => onView?.(invoice)}
                className="group flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-muted/30"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-muted-foreground transition group-hover:border-primary/10 group-hover:bg-primary/5 group-hover:text-primary">
                  <FileText className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-xs font-semibold">
                      {invoice.invoice_number}
                    </p>

                    <span
                      className={`hidden rounded-full border px-2 py-0.5 text-[8px] font-bold sm:inline-flex ${getStatusTone(
                        status,
                      )}`}
                    >
                      {normalizeStatus(status)}
                    </span>
                  </div>

                  <p className="mt-0.5 truncate text-[9px] text-muted-foreground">
                    {getPatientName(invoice)}
                    {" · "}
                    {formatDate(
                      invoice.issued_at ??
                        invoice.created_at,
                    )}
                  </p>
                </div>

                <p className="text-xs font-bold tabular-nums">
                  {formatMoney(
                    Number(invoice.total),
                  )}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Header({
  title,
  description,
  count,
}: {
  title: string;
  description: string;
  count: number;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
      <div>
        <h3 className="text-sm font-semibold">
          {title}
        </h3>

        <p className="mt-0.5 text-[10px] text-muted-foreground">
          {description}
        </p>
      </div>

      <span className="rounded-full border border-border bg-muted/50 px-2 py-1 text-[8px] font-bold text-muted-foreground">
        {count}
      </span>
    </div>
  );
}