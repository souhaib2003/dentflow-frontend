import { useState } from "react";
import { useDashboard } from "@/hooks/useDashboard";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { CalendarClock, CalendarRange, CheckCircle2, XCircle } from "lucide-react";

const SERIES = [
  { key: "completed", label: "Completed", color: "#10b981", icon: CheckCircle2 },
  { key: "scheduled", label: "Scheduled", color: "hsl(var(--primary))", icon: CalendarClock },
  { key: "cancelled", label: "Cancelled", color: "#f43f5e", icon: XCircle },
] as const;

type SeriesKey = (typeof SERIES)[number]["key"];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-[150px] rounded-lg border border-border bg-background p-3 text-xs shadow-lg">
      <p className="mb-2 font-semibold text-foreground">{label}</p>
      {payload.map((item: any) => (
        <div key={item.dataKey} className="flex justify-between gap-6 py-0.5">
          <span className="text-muted-foreground">{item.name}</span>
          <span className="font-semibold tabular-nums text-foreground">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AppointmentAnalytics() {
  const { data, loading } = useDashboard();
  const [focus, setFocus] = useState<SeriesKey | null>(null);
  const analytics = data?.appointment_analytics;

  if (loading) {
    return (
      <div className="h-[430px] animate-pulse rounded-2xl border border-border bg-surface motion-reduce:animate-none" />
    );
  }

  if (!analytics) {
    return (
      <div className="flex h-[430px] items-center justify-center rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted-foreground">
        Appointment data couldn’t load. Refresh the page to try again.
      </div>
    );
  }

  const { completed, scheduled, cancelled } = analytics.summary;
  const total = completed + scheduled + cancelled;
  const closed = completed + cancelled;
  const rate = closed ? Math.round((completed / closed) * 100) : null;
  const visible = SERIES.filter((s) => !focus || s.key === focus);

  return (
    <section className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
            <CalendarRange className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground sm:text-base">
              Appointment Analytics
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              <span className="tabular-nums">{total}</span> appointments this week
            </p>
          </div>
        </div>

        {rate !== null && (
          <div className="flex items-center gap-3">
            <p className="max-w-[110px] text-right text-xs text-muted-foreground">
              completed, of completed + cancelled
            </p>
            <div
              className="grid h-12 w-12 place-items-center rounded-full"
              style={{
                background: `conic-gradient(#10b981 ${rate}%, hsl(var(--muted)) 0)`,
              }}
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-surface text-xs font-bold tabular-nums text-foreground">
                {rate}%
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Totals double as legend and filter */}
      <div className="mt-5 grid grid-cols-3 gap-2 px-4 sm:gap-3 sm:px-6">
        {SERIES.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={focus === s.key}
            onClick={() => setFocus(focus === s.key ? null : s.key)}
            className={`rounded-xl border p-3 text-left transition hover:bg-muted/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:p-4 ${
              focus === s.key ? "border-primary bg-muted" : "border-border/70 bg-surface"
            } ${focus && focus !== s.key ? "opacity-50" : ""}`}
          >
            <s.icon className="h-5 w-5" style={{ color: s.color }} />
            <span className="mt-3 block text-lg font-semibold tracking-tight tabular-nums text-foreground">
              {analytics.summary[s.key]}
            </span>
            <span className="block text-xs text-muted-foreground">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="h-[260px] min-h-0 flex-1 p-4 text-muted-foreground sm:px-6">
        {analytics.chart.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm">
            No appointments this week yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={analytics.chart}
              margin={{ top: 8, right: 0, left: -20, bottom: 0 }}
            >
              <defs>
                {SERIES.map((s) => (
                  <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0.6} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid
                strokeDasharray="3 6"
                vertical={false}
                stroke="currentColor"
                strokeOpacity={0.15}
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                fontSize={11}
                tick={{ fill: "currentColor" }}
                dy={6}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                fontSize={11}
                tick={{ fill: "currentColor" }}
              />
              <Tooltip
                cursor={{ fill: "currentColor", fillOpacity: 0.06 }}
                content={<CustomTooltip />}
              />
              {visible.map((s) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  stackId="day"
                  fill={`url(#fill-${s.key})`}
                  stroke="hsl(var(--background))"
                  strokeWidth={2}
                  radius={6}
                  maxBarSize={28}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}