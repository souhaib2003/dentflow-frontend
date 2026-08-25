import { useMemo } from "react";

import type { Payment } from "@/types/billing";

export function RevenueChart({
  payments,
  formatMoney,
}: {
  payments: Payment[];
  formatMoney: (value: number) => string;
}) {
  const data = useMemo(() => {
    const map = new Map<string, number>();

    payments.forEach((payment) => {
      const status = payment.status?.toLowerCase();

      if (
        ![
          "completed",
          "paid",
          "success",
          "successful",
          "confirmed",
        ].includes(status)
      ) {
        return;
      }

      const date =
        payment.paid_at ??
        payment.created_at;

      if (!date) return;

      const key = new Date(date)
        .toISOString()
        .slice(0, 10);

      map.set(
        key,
        (map.get(key) ?? 0) +
          Number(payment.amount || 0),
      );
    });

    return [...map.entries()]
      .sort(([a], [b]) =>
        a.localeCompare(b),
      )
      .slice(-14);
  }, [payments]);

  const max =
    Math.max(
      ...data.map(([, value]) => value),
      1,
    );

  return (
    <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
      <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold">
            Revenue overview
          </h3>

          <p className="mt-0.5 text-[10px] text-muted-foreground">
            Payments collected over the last 14 active days
          </p>
        </div>

        <span className="rounded-full border border-primary/10 bg-primary/10 px-2.5 py-1 text-[8px] font-bold text-primary">
          LIVE
        </span>
      </div>

      <div className="p-5">
        {data.length === 0 ? (
          <div className="flex h-[240px] items-center justify-center text-center">
            <div>
              <p className="text-xs font-semibold">
                No revenue data yet
              </p>

              <p className="mt-1 text-[10px] text-muted-foreground">
                Completed payments will appear here.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex h-[240px] items-end gap-2 sm:gap-3">
            {data.map(([date, value]) => {
              const height =
                Math.max(
                  8,
                  (value / max) * 180,
                );

              return (
                <div
                  key={date}
                  className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
                >
                  <div className="pointer-events-none absolute -translate-y-2 rounded-lg border border-border bg-card px-2 py-1 text-[9px] font-semibold opacity-0 shadow-lg transition group-hover:opacity-100">
                    {formatMoney(value)}
                  </div>

                  <div
                    className="w-full max-w-[32px] rounded-t-lg bg-primary/80 transition-all duration-500 group-hover:bg-primary"
                    style={{
                      height: `${height}px`,
                    }}
                  />

                  <span className="text-[8px] text-muted-foreground">
                    {new Date(
                      date,
                    ).toLocaleDateString(
                      "en-US",
                      {
                        day: "2-digit",
                        month: "short",
                      },
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}