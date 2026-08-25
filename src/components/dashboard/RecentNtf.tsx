import { Bell, CreditCard, Clock3, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useDashboard } from "@/hooks/useDashboard";

interface RecentPayment {
  id: number;
  amount: string;
  paid_at: string;
  invoice?: {
    invoice_number: string;
    patient?: {
      first_name: string;
      last_name: string;
    };
  };
}

export default function RecentNotifications() {
  const { data, loading } = useDashboard();

  if (loading) {
    return (
      <div className="h-[320px] animate-pulse rounded-2xl border border-border bg-surface" />
    );
  }

  const payments: RecentPayment[] =
    (data?.recent_payments ?? []) as RecentPayment[];

  return (
    <section
      className="
        flex
        h-full
        w-full
        min-w-0
        flex-col
        overflow-hidden
        rounded-2xl
        border
        border-border
        bg-surface
        shadow-soft
      "
    >
      {/* Header */}
      <div
        className="
          flex
          items-center
          justify-between
          gap-3
          border-b
          border-border/70
          px-4
          py-4
          sm:px-5
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-primary-soft
              text-primary
            "
          >
            <Bell className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
              Notifications
            </h2>

            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              Recent activity
            </p>
          </div>
        </div>

        <Link
          to="/billing"
          className="
            flex
            shrink-0
            items-center
            gap-1
            rounded-lg
            px-2
            py-1.5
            text-xs
            font-medium
            text-muted-foreground
            transition
            hover:bg-muted
            hover:text-primary
          "
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Content */}
      <div className="flex-1 p-3 sm:p-4">
        {payments.length === 0 ? (
          <div className="flex min-h-[230px] flex-col items-center justify-center text-center">
            <div
              className="
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-full
                bg-muted
                text-muted-foreground
              "
            >
              <Bell className="h-5 w-5" />
            </div>

            <p className="mt-3 text-sm font-medium text-foreground">
              No notifications
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              New activity will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {payments.slice(0, 5).map((payment) => {
              const patientName =
                `${payment.invoice?.patient?.first_name ?? ""} ${
                  payment.invoice?.patient?.last_name ?? ""
                }`.trim();

              return (
                <div
                  key={payment.id}
                  className="
                    flex
                    min-w-0
                    items-center
                    gap-3
                    rounded-xl
                    p-3
                    transition-colors
                    hover:bg-muted/60
                  "
                >
                  {/* Icon */}
                  <div
                    className="
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-emerald-500/10
                      text-emerald-600
                    "
                  >
                    <CreditCard className="h-4 w-4" />
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <p className="truncate text-sm font-medium text-foreground">
                        Payment received
                      </p>
                    </div>

                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {patientName || "Patient"}{" "}
                      <span className="text-muted-foreground/50">•</span>{" "}
                      Invoice #{payment.invoice?.invoice_number ?? "—"}
                    </p>

                    <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground/70">
                      <Clock3 className="h-3 w-3" />

                      <span>
                        {new Date(payment.paid_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-emerald-600">
                      +{Number(payment.amount).toLocaleString()} MAD
                    </p>

                    <span className="mt-0.5 block text-[10px] text-muted-foreground">
                      Paid
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}