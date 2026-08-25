import {
  CalendarDays,
  CreditCard,
  FileText,
  Receipt,
  User,
  X,
} from "lucide-react";

type Patient = {
  id: number;
  full_name?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
};

type Payment = {
  id: number;
  amount: number | string;
  payment_method: string;
  status: string;
  paid_at?: string | null;
  transaction_reference?: string | null;
};

export type InvoiceDetails = {
  id: number;
  invoice_number: string;
  patient_id?: number;
  patient?: Patient;
  subtotal: number | string;
  discount: number | string;
  tax: number | string;
  total: number | string;
  paid?: number | string;
  remaining?: number | string;
  status: string;
  issued_at?: string | null;
  due_date?: string | null;
  notes?: string | null;
  payments?: Payment[];
};

type InvoiceDetailsModalProps = {
  invoice: InvoiceDetails;
  onClose: () => void;
};

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatMoney(value: unknown): string {
  return `${toNumber(value).toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
}

function formatDate(
  value?: string | null,
): string {
  if (!value) return "—";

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
  patient?: Patient,
): string {
  if (!patient) return "Unknown patient";

  if (patient.full_name) {
    return patient.full_name;
  }

  if (patient.name) {
    return patient.name;
  }

  return [
    patient.first_name,
    patient.last_name,
  ]
    .filter(Boolean)
    .join(" ") || `Patient #${patient.id}`;
}

function getStatusClass(
  status: string,
): string {
  const normalized =
    status.toLowerCase();

  if (normalized === "paid") {
    return "border-emerald-500/15 bg-emerald-500/10 text-emerald-600";
  }

  if (normalized === "overdue") {
    return "border-red-500/15 bg-red-500/10 text-red-600";
  }

  if (normalized === "pending") {
    return "border-amber-500/15 bg-amber-500/10 text-amber-600";
  }

  return "border-border bg-muted text-muted-foreground";
}

export function InvoiceDetailsModal({
  invoice,
  onClose,
}: InvoiceDetailsModalProps) {
  const paid =
    invoice.paid !== undefined
      ? toNumber(invoice.paid)
      : invoice.payments?.reduce(
          (sum, payment) =>
            ["completed", "paid", "success"].includes(
              payment.status?.toLowerCase(),
            )
              ? sum + toNumber(payment.amount)
              : sum,
          0,
        ) ?? 0;

  const remaining =
    invoice.remaining !== undefined
      ? toNumber(invoice.remaining)
      : Math.max(
          0,
          toNumber(invoice.total) - paid,
        );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5">
      <button
        type="button"
        aria-label="Close invoice details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/65 backdrop-blur-md"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-[760px] overflow-hidden rounded-[28px] border border-white/10 bg-card/95 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

        {/* Header */}
        <div className="border-b border-border/70 px-5 py-5 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary">
                <Receipt className="h-5 w-5" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold tracking-tight">
                    {invoice.invoice_number}
                  </h2>

                  <span
                    className={`rounded-full border px-2 py-1 text-[8px] font-bold ${getStatusClass(
                      invoice.status,
                    )}`}
                  >
                    {invoice.status}
                  </span>
                </div>

                <p className="mt-1 text-[10px] text-muted-foreground">
                  Invoice details and payment history
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-7">
          <div className="space-y-5">
            {/* Patient + dates */}
            <div className="grid gap-3 sm:grid-cols-3">
              <InfoCard
                icon={User}
                label="Patient"
                value={getPatientName(
                  invoice.patient,
                )}
              />

              <InfoCard
                icon={CalendarDays}
                label="Issued"
                value={formatDate(
                  invoice.issued_at,
                )}
              />

              <InfoCard
                icon={CalendarDays}
                label="Due date"
                value={formatDate(
                  invoice.due_date,
                )}
              />
            </div>

            {/* Amount overview */}
            <div className="grid gap-3 sm:grid-cols-3">
              <AmountCard
                label="Invoice total"
                value={formatMoney(
                  invoice.total,
                )}
              />

              <AmountCard
                label="Paid"
                value={formatMoney(paid)}
                positive
              />

              <AmountCard
                label="Remaining"
                value={formatMoney(
                  remaining,
                )}
                warning={remaining > 0}
              />
            </div>

            {/* Breakdown */}
            <section className="overflow-hidden rounded-2xl border border-border/70 bg-muted/20">
              <div className="border-b border-border/70 px-4 py-3">
                <h3 className="text-xs font-semibold">
                  Invoice breakdown
                </h3>
              </div>

              <div className="space-y-3 p-4">
                <BreakdownRow
                  label="Subtotal"
                  value={formatMoney(
                    invoice.subtotal,
                  )}
                />

                <BreakdownRow
                  label="Discount"
                  value={`-${formatMoney(
                    invoice.discount,
                  )}`}
                />

                <BreakdownRow
                  label="Tax"
                  value={formatMoney(
                    invoice.tax,
                  )}
                />

                <div className="border-t border-border/70 pt-3">
                  <BreakdownRow
                    label="Total"
                    value={formatMoney(
                      invoice.total,
                    )}
                    strong
                  />
                </div>
              </div>
            </section>

            {/* Payments */}
            <section className="overflow-hidden rounded-2xl border border-border/70 bg-card">
              <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/10 bg-primary/10 text-primary">
                    <CreditCard className="h-3.5 w-3.5" />
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold">
                      Payment history
                    </h3>

                    <p className="text-[9px] text-muted-foreground">
                      {invoice.payments?.length ?? 0} payment(s)
                    </p>
                  </div>
                </div>
              </div>

              {!invoice.payments?.length ? (
                <div className="px-4 py-8 text-center">
                  <CreditCard className="mx-auto h-6 w-6 text-muted-foreground/60" />

                  <p className="mt-2 text-[10px] font-semibold">
                    No payments recorded
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border/70">
                  {invoice.payments.map(
                    (payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/10 bg-emerald-500/10 text-emerald-600">
                          <CreditCard className="h-3.5 w-3.5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold">
                            {payment.payment_method}
                          </p>

                          <p className="mt-0.5 text-[9px] text-muted-foreground">
                            {formatDate(
                              payment.paid_at,
                            )}
                            {payment.transaction_reference
                              ? ` · ${payment.transaction_reference}`
                              : ""}
                          </p>
                        </div>

                        <p className="text-xs font-bold text-emerald-600">
                          +{formatMoney(
                            payment.amount,
                          )}
                        </p>
                      </div>
                    ),
                  )}
                </div>
              )}
            </section>

            {/* Notes */}
            {invoice.notes && (
              <section className="rounded-2xl border border-border/70 bg-muted/20 p-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-primary" />

                  <p className="text-xs font-semibold">
                    Notes
                  </p>
                </div>

                <p className="mt-2 whitespace-pre-wrap text-[10px] leading-5 text-muted-foreground">
                  {invoice.notes}
                </p>
              </section>
            )}

            <div className="flex justify-end border-t border-border/70 pt-5">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-xl border border-border bg-background px-5 text-xs font-semibold transition hover:bg-muted"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-primary" />

        <p className="text-[9px] font-medium text-muted-foreground">
          {label}
        </p>
      </div>

      <p className="mt-2 truncate text-xs font-semibold">
        {value}
      </p>
    </div>
  );
}

function AmountCard({
  label,
  value,
  positive = false,
  warning = false,
}: {
  label: string;
  value: string;
  positive?: boolean;
  warning?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        positive
          ? "border-emerald-500/10 bg-emerald-500/[0.04]"
          : warning
            ? "border-amber-500/10 bg-amber-500/[0.04]"
            : "border-border/70 bg-muted/30"
      }`}
    >
      <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
        {label}
      </p>

      <p
        className={`mt-1 text-lg font-bold ${
          positive
            ? "text-emerald-600"
            : warning
              ? "text-amber-600"
              : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function BreakdownRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span
        className={`text-[10px] ${
          strong
            ? "font-bold text-foreground"
            : "text-muted-foreground"
        }`}
      >
        {label}
      </span>

      <span
        className={`text-xs ${
          strong
            ? "font-bold"
            : "font-semibold"
        }`}
      >
        {value}
      </span>
    </div>
  );
}