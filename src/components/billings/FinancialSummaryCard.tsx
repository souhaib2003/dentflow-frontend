import {
  ArrowUpRight,
  Wallet,
} from "lucide-react";

type FinancialSummaryCardProps = {
  paidInvoiceCount: number;
  pendingInvoiceCount: number;
  overdueInvoiceCount: number;
  collectionRate: number;
  totalInvoiced: number;
  collected: number;
  outstanding: number;
};

function formatMoney(value: number): string {
  return `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/30 p-3 transition hover:border-primary/15 hover:bg-primary/[0.03]">
      <p className="text-[9px] text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

export function FinancialSummaryCard({
  paidInvoiceCount,
  pendingInvoiceCount,
  overdueInvoiceCount,
  collectionRate,
  totalInvoiced,
  collected,
  outstanding,
}: FinancialSummaryCardProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
      <div className="border-b border-border/70 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
            <Wallet className="h-4 w-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              Financial summary
            </h3>

            <p className="mt-0.5 text-[10px] text-muted-foreground">
              Current clinic financial overview
            </p>
          </div>
        </div>
      </div>

      <div className="p-5">
        {/* Main financial overview */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              Invoiced
            </p>

            <p className="mt-1 text-lg font-bold tracking-tight">
              {formatMoney(totalInvoiced)}
            </p>

            <p className="mt-1 text-[9px] text-muted-foreground">
              Recorded invoice value
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/10 bg-emerald-500/[0.04] p-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              Collected
            </p>

            <p className="mt-1 text-lg font-bold tracking-tight text-emerald-600">
              {formatMoney(collected)}
            </p>

            <p className="mt-1 text-[9px] text-muted-foreground">
              Completed payments
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/10 bg-amber-500/[0.04] p-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              Outstanding
            </p>

            <p className="mt-1 text-lg font-bold tracking-tight text-amber-600">
              {formatMoney(outstanding)}
            </p>

            <p className="mt-1 text-[9px] text-muted-foreground">
              Awaiting payment
            </p>
          </div>
        </div>

        {/* Collection rate */}
        <div className="mt-5 rounded-2xl border border-primary/10 bg-primary/[0.035] p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
                <ArrowUpRight className="h-4 w-4" />
              </div>

              <div>
                <p className="text-xs font-semibold">
                  Collection performance
                </p>

                <p className="mt-0.5 text-[9px] text-muted-foreground">
                  Percentage of invoices already collected
                </p>
              </div>
            </div>

            <span className="text-sm font-bold text-primary">
              {collectionRate.toFixed(1)}%
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary shadow-[0_0_15px_rgba(59,130,246,0.35)] transition-all duration-700"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(0, collectionRate),
                )}%`,
              }}
            />
          </div>
        </div>

        {/* Invoice counters */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <MiniStat
            label="Paid invoices"
            value={String(paidInvoiceCount)}
          />

          <MiniStat
            label="Pending invoices"
            value={String(pendingInvoiceCount)}
          />

          <MiniStat
            label="Overdue invoices"
            value={String(overdueInvoiceCount)}
          />

          <MiniStat
            label="Collection rate"
            value={`${collectionRate.toFixed(1)}%`}
          />
        </div>
      </div>
    </section>
  );
}