import {
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  FileText,
  Receipt,
  Wallet,
} from "lucide-react";

type BillingKpisProps = {
  totalInvoiced: number;
  collected: number;
  pending: number;
  overdue: number;
};

function formatMoney(value: number): string {
  return `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
}

type KpiCardProps = {
  label: string;
  value: string;
  description: string;
  trend: string;
  icon: typeof Wallet;
  negative?: boolean;
  warning?: boolean;
};

function KpiCard({
  label,
  value,
  description,
  trend,
  icon: Icon,
  negative = false,
  warning = false,
}: KpiCardProps) {
  const badgeClass = warning
    ? "border-red-500/15 bg-red-500/10 text-red-600"
    : negative
      ? "border-amber-500/15 bg-amber-500/10 text-amber-600"
      : "border-emerald-500/15 bg-emerald-500/10 text-emerald-600";

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_15px_45px_rgba(0,0,0,0.08)]">
      {/* Glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="pointer-events-none absolute -bottom-16 -left-16 h-28 w-28 rounded-full bg-primary/5 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[8px] font-bold ${badgeClass}`}
          >
            {warning || negative ? (
              <ArrowDownRight className="h-3 w-3" />
            ) : (
              <ArrowUpRight className="h-3 w-3" />
            )}

            {trend}
          </span>
        </div>

        <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 text-xl font-bold tracking-tight">
          {value}
        </p>

        <p className="mt-1 text-[9px] text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

export function BillingKpis({
  totalInvoiced,
  collected,
  pending,
  overdue,
}: BillingKpisProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Total invoiced"
        value={formatMoney(totalInvoiced)}
        description="Total value of recorded invoices"
        trend="Live"
        icon={Wallet}
      />

      <KpiCard
        label="Collected"
        value={formatMoney(collected)}
        description="Completed payments"
        trend="Live"
        icon={CreditCard}
      />

      <KpiCard
        label="Pending"
        value={formatMoney(pending)}
        description="Awaiting payment"
        trend="Live"
        icon={Receipt}
        negative
      />

      <KpiCard
        label="Overdue"
        value={formatMoney(overdue)}
        description="Requires attention"
        trend="Attention"
        icon={FileText}
        warning
      />
    </div>
  );
}