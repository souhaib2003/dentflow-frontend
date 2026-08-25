import {
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  FileWarning,
  Receipt,
  Wallet,
} from "lucide-react";

export function BillingStats({
  totalInvoiced,
  collected,
  pending,
  overdue,
  formatMoney,
}: {
  totalInvoiced: number;
  collected: number;
  pending: number;
  overdue: number;
  formatMoney: (value: number) => string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat
        label="Total invoiced"
        value={formatMoney(totalInvoiced)}
        description="Total value of invoices"
        icon={Wallet}
        badge="Live"
      />

      <Stat
        label="Collected"
        value={formatMoney(collected)}
        description="Completed payments"
        icon={CreditCard}
        badge="Live"
      />

      <Stat
        label="Pending"
        value={formatMoney(pending)}
        description="Awaiting payment"
        icon={Receipt}
        badge="Pending"
        warning
      />

      <Stat
        label="Overdue"
        value={formatMoney(overdue)}
        description="Requires attention"
        icon={FileWarning}
        badge="Attention"
        danger
      />
    </div>
  );
}

function Stat({
  label,
  value,
  description,
  icon: Icon,
  badge,
  warning,
  danger,
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof Wallet;
  badge: string;
  warning?: boolean;
  danger?: boolean;
}) {
  const badgeClass = danger
    ? "border-red-500/15 bg-red-500/10 text-red-600"
    : warning
      ? "border-amber-500/15 bg-amber-500/10 text-amber-600"
      : "border-emerald-500/15 bg-emerald-500/10 text-emerald-600";

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_15px_45px_rgba(0,0,0,0.08)]">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-3xl opacity-0 transition group-hover:opacity-100" />

      <div className="relative">
        <div className="flex items-start justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[8px] font-bold ${badgeClass}`}
          >
            {danger || warning ? (
              <ArrowDownRight className="h-3 w-3" />
            ) : (
              <ArrowUpRight className="h-3 w-3" />
            )}

            {badge}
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