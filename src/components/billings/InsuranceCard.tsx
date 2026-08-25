import {
  ShieldCheck,
} from "lucide-react";

type InsuranceCardProps = {
  invoiceCount: number;
  paymentCount: number;
  collected: number;
  outstanding: number;
};

function formatMoney(value: number): string {
  return `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
}

function InsuranceCell({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/30 p-3 transition hover:border-primary/20 hover:bg-primary-soft/30">
      <p className="text-[9px] font-medium text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 text-sm font-bold tabular-nums">
        {value}
      </p>
    </div>
  );
}

export function InsuranceCard({
  invoiceCount,
  paymentCount,
  collected,
  outstanding,
}: InsuranceCardProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
      <div className="border-b border-border/70 px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
              <ShieldCheck className="h-4 w-4" />
            </div>

            <div>
              <h3 className="text-sm font-semibold">
                Insurance
              </h3>

              <p className="mt-0.5 text-[10px] text-muted-foreground">
                Coverage and reimbursement overview
              </p>
            </div>
          </div>

          <span className="rounded-full border border-primary/10 bg-primary/10 px-2 py-1 text-[8px] font-bold text-primary">
            READY
          </span>
        </div>
      </div>

      <div className="p-5">
        {/* Module status */}
        <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-muted/30 p-4">
          <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold">
                Insurance module
              </p>

              <p className="mt-1 max-w-[250px] text-[10px] leading-5 text-muted-foreground">
                Billing structure is ready for future insurance claims and reimbursement workflows.
              </p>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <InsuranceCell
            label="Invoices"
            value={String(invoiceCount)}
          />

          <InsuranceCell
            label="Payments"
            value={String(paymentCount)}
          />

          <InsuranceCell
            label="Collected"
            value={formatMoney(collected)}
          />

          <InsuranceCell
            label="Outstanding"
            value={formatMoney(outstanding)}
          />
        </div>

        {/* Future feature */}
        <button
          type="button"
          disabled
          className="mt-4 w-full cursor-not-allowed rounded-xl border border-border bg-background py-2.5 text-xs font-semibold text-muted-foreground opacity-70"
        >
          Insurance management
        </button>

        <p className="mt-2 text-center text-[9px] text-muted-foreground">
          Claims and reimbursement workflows will be available in a future update.
        </p>
      </div>
    </section>
  );
}