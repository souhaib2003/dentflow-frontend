import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CreditCard, FileText } from "lucide-react";

import { useDashboard } from "@/hooks/useDashboard";

export default function PaymentActivity() {
  const { data, loading } = useDashboard();

  const payments = data?.recent_payments ?? [];

  if (loading) {
    return (
      <div
        className="
          h-full
          min-h-[360px]
          animate-pulse
          rounded-3xl
          border
          border-border
          bg-surface
        "
      />
    );
  }

  return (
    <div
      className="
        group
        flex
        h-full
        w-full
        flex-col
        overflow-hidden
        rounded-3xl
        border
        border-border
        bg-surface
        shadow-soft
        transition-all
        duration-300
        hover:border-primary/20
        hover:shadow-lg
      "
    >
      {/* Header */}

      <div
        className="
          flex
          items-center
          justify-between
          border-b
          border-border/70
          px-5
          py-5
          sm:px-6
        "
      >
        <div className="flex items-center gap-3">
          {/* Icon */}

          <div
            className="
              relative
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-xl
              bg-primary-soft
              text-primary
            "
          >
            <div
              className="
                absolute
                -right-3
                -top-3
                h-8
                w-8
                rounded-full
                bg-primary/10
                blur-md
              "
            />

            <CreditCard className="relative h-5 w-5" />
          </div>

          <div>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Payment Activity
            </h2>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Latest completed payments
            </p>
          </div>
        </div>

        <Link
          to="/billing"
          className="
            hidden
            items-center
            gap-1.5
            rounded-xl
            border
            border-border
            bg-background
            px-3
            py-2
            text-xs
            font-medium
            text-muted-foreground
            transition-all
            hover:border-primary/30
            hover:bg-primary-soft
            hover:text-primary
            sm:inline-flex
          "
        >
          View all

          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Content */}

      <div className="flex flex-1 flex-col px-5 py-5 sm:px-6">
        {payments.length === 0 ? (
          /* Empty State */

          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <div
              className="
                mb-3
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-2xl
                bg-primary-soft
                text-primary
              "
            >
              <CreditCard className="h-5 w-5" />
            </div>

            <p className="text-sm font-medium text-foreground">
              No payments yet
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Completed payments will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Payments */}

            <div className="space-y-2.5">
              {payments.slice(0, 5).map((payment: any) => {
                const isCompleted =
                  payment.status === "completed";

                return (
                  <div
                    key={payment.id}
                    className="
                      group/payment
                      flex
                      items-center
                      justify-between
                      gap-3
                      rounded-2xl
                      border
                      border-border/70
                      bg-background/60
                      px-3
                      py-3
                      transition-all
                      duration-200
                      hover:border-primary/20
                      hover:bg-primary-soft/30
                    "
                  >
                    {/* Left */}

                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`
                          flex
                          h-9
                          w-9
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-amber-50 text-amber-600"
                          }
                        `}
                      >
                        <FileText className="h-4 w-4" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">
                          Invoice #
                          {payment.invoice?.invoice_number ?? "—"}
                        </p>

                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {payment.invoice?.patient?.first_name ??
                            "Unknown"}{" "}
                          {payment.invoice?.patient?.last_name ?? ""}
                        </p>
                      </div>
                    </div>

                    {/* Amount */}

                    <div className="shrink-0 text-right">
                      <p
                        className={`
                          text-xs
                          font-semibold
                          ${
                            isCompleted
                              ? "text-emerald-600"
                              : "text-amber-600"
                          }
                        `}
                      >
                        +{Number(payment.amount ?? 0).toLocaleString()} MAD
                      </p>

                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {isCompleted
                          ? "Completed"
                          : payment.status}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}

            <div className="mt-auto pt-5">
              <Link
                to="/billing"
                className="
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-border
                  bg-background
                  py-2.5
                  text-xs
                  font-medium
                  text-muted-foreground
                  transition-all
                  hover:border-primary/30
                  hover:bg-primary-soft
                  hover:text-primary
                "
              >
                Open billing

                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}