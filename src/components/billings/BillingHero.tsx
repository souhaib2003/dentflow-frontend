import {
  Plus,
  RefreshCw,
  Receipt,
  Wallet,
} from "lucide-react";

type BillingHeroProps = {
  outstanding: number;
  invoiceCount: number;
  refreshing?: boolean;
  onNewInvoice: () => void;
  onCollectPayment: () => void;
  onRefresh: () => void;
};

function formatMoney(value: number): string {
  return `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
}

export function BillingHero({
  outstanding,
  invoiceCount,
  refreshing = false,
  onNewInvoice,
  onCollectPayment,
  onRefresh,
}: BillingHeroProps) {
  return (
    <section className="group relative overflow-hidden rounded-[26px] border border-border/80 bg-card shadow-soft">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-primary/10 blur-[90px]" />

      <div className="pointer-events-none absolute -bottom-28 -left-20 h-56 w-56 rounded-full bg-primary/5 blur-[80px]" />

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="relative flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Main balance */}
        <div className="flex items-center gap-4">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-[0_0_30px_rgba(59,130,246,0.1)]">
            <Wallet className="h-5 w-5" />

            <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-primary/10" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Outstanding balance
              </p>

              <span className="rounded-full border border-amber-500/10 bg-amber-500/10 px-2 py-0.5 text-[8px] font-bold text-amber-600">
                {invoiceCount}{" "}
                {invoiceCount === 1
                  ? "invoice"
                  : "invoices"}
              </span>
            </div>

            <p className="mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">
              {formatMoney(outstanding)}
            </p>

            <p className="mt-1 text-[10px] text-muted-foreground">
              Amount currently awaiting payment
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCollectPayment}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-4 text-xs font-semibold transition hover:border-primary/20 hover:bg-muted"
          >
            Collect Payment
          </button>

          <button
            type="button"
            onClick={onNewInvoice}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-[0_8px_25px_rgba(59,130,246,0.2)] transition hover:-translate-y-0.5 hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            New Invoice
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            title="Refresh billing"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/70 text-muted-foreground transition hover:border-primary/20 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
          </button>
        </div>
      </div>
    </section>
  );
}