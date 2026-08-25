import { ArrowUpRight } from "lucide-react";

type PaymentPerformanceProps = {
  collectionRate: number;
};

export function PaymentPerformance({
  collectionRate,
}: PaymentPerformanceProps) {
  const rate = Math.min(
    100,
    Math.max(0, collectionRate),
  );

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
      <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 -left-16 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary shadow-[0_0_25px_rgba(59,130,246,0.08)]">
            <ArrowUpRight className="h-5 w-5" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              Payment performance
            </h3>

            <p className="mt-1 max-w-xl text-[10px] leading-5 text-muted-foreground">
              Your clinic has collected{" "}
              <span className="font-semibold text-foreground">
                {rate.toFixed(1)}%
              </span>{" "}
              of recorded invoice value.
            </p>
          </div>
        </div>

        <div className="w-full min-w-0 lg:w-[260px]">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-semibold">
              Collection rate
            </span>

            <span className="text-xs font-bold">
              {rate.toFixed(1)}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary shadow-[0_0_15px_rgba(59,130,246,0.35)] transition-all duration-700"
              style={{
                width: `${rate}%`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}