export function BillingSkeleton() {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="h-32 animate-pulse rounded-[24px] border border-border bg-card" />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-border bg-card"
          />
        ))}
      </div>

      {/* Summary */}
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="h-[430px] animate-pulse rounded-2xl border border-border bg-card" />

        <div className="h-[430px] animate-pulse rounded-2xl border border-border bg-card" />
      </div>

      {/* Lists */}
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-80 animate-pulse rounded-2xl border border-border bg-card" />

        <div className="h-80 animate-pulse rounded-2xl border border-border bg-card" />
      </div>

      {/* Performance */}
      <div className="h-32 animate-pulse rounded-2xl border border-border bg-card" />
    </div>
  );
}