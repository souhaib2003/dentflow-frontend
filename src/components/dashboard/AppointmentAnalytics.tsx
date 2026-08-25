
import { useDashboard } from "@/hooks/useDashboard";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  CalendarRange,
  CheckCircle2,
  CalendarClock,
  XCircle,
  ChevronDown,
} from "lucide-react";

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-[170px] rounded-xl border border-border bg-background/95 p-3 shadow-xl backdrop-blur-xl">
      <p className="mb-3 text-xs font-semibold text-foreground">
        {label}
      </p>

      <div className="space-y-2">
        {payload.map((item: any) => (
          <div
            key={item.dataKey}
            className="flex items-center justify-between gap-6"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              <span className="text-xs text-muted-foreground capitalize">
                {item.dataKey}
              </span>
            </div>

            <span className="text-xs font-semibold text-foreground">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

type StatCardProps = {
  icon: React.ElementType;
  label: string;
  value: number | string;
  iconClassName: string;
  glowClassName: string;
};

function StatCard({
  icon: Icon,
  label,
  value,
  iconClassName,
  glowClassName,
}: StatCardProps) {
  return (
    <div
      className={`
        relative
        overflow-hidden
        rounded-xl
        border
        border-border/70
        bg-surface
        p-4
        transition-all
        duration-200
        hover:border-border
        hover:shadow-sm
      `}
    >
      <div
        className={`
          pointer-events-none
          absolute
          -right-6
          -top-6
          h-20
          w-20
          rounded-full
          blur-2xl
          opacity-40
          ${glowClassName}
        `}
      />

      <div className="relative flex items-center gap-3">
        <div
          className={`
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-lg
            ${iconClassName}
          `}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">
            {label}
          </p>

          <p className="mt-0.5 text-lg font-semibold tracking-tight text-foreground">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AppointmentAnalytics() {
  const { data, loading } = useDashboard();

  const analytics = data?.appointment_analytics;

  if (loading || !analytics) {
    return (
      <div className="h-[430px] animate-pulse rounded-2xl border border-border bg-surface" />
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="
        relative
        flex
        h-full
        w-full
        flex-col
        overflow-hidden
        rounded-2xl
        border
        border-border
        bg-surface
        shadow-soft
      "
    >
      {/* Subtle top glow */}
      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-0
          h-32
          w-2/3
          -translate-x-1/2
          rounded-full
          bg-primary/5
          blur-3xl
        "
      />

      {/* Header */}
      <div
        className="
          relative
          flex
          items-center
          justify-between
          border-b
          border-border/70
          px-5
          py-4
          sm:px-6
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              overflow-hidden
              rounded-xl
              border
              border-primary/10
              bg-primary/10
              text-primary
            "
          >
            <div
              className="
                absolute
                inset-0
                bg-primary/10
                blur-xl
              "
            />

            <CalendarRange className="relative h-4.5 w-4.5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground sm:text-base">
                Appointment Analytics
              </h2>

              <span className="hidden rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-flex">
                7D
              </span>
            </div>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Appointment activity overview
            </p>
          </div>
        </div>

        <button
          type="button"
          className="
            flex
            h-9
            items-center
            gap-1.5
            rounded-lg
            border
            border-border
            bg-background/60
            px-3
            text-xs
            font-medium
            text-muted-foreground
            transition-all
            hover:border-primary/25
            hover:bg-primary/5
            hover:text-primary
          "
        >
          This Week
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Chart */}
      <div className="relative px-4 pt-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="h-[245px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={analytics.chart}
              margin={{
                top: 8,
                right: 4,
                left: -20,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id="appointmentCompleted"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#10b981"
                    stopOpacity={0.16}
                  />
                  <stop
                    offset="100%"
                    stopColor="#10b981"
                    stopOpacity={0}
                  />
                </linearGradient>

                <linearGradient
                  id="appointmentScheduled"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.14}
                  />
                  <stop
                    offset="100%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0}
                  />
                </linearGradient>

                <linearGradient
                  id="appointmentCancelled"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#ef4444"
                    stopOpacity={0.10}
                  />
                  <stop
                    offset="100%"
                    stopColor="#ef4444"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                stroke="currentColor"
                className="text-border/50"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                fontSize={11}
                tick={{
                  fill: "currentColor",
                }}
                className="text-muted-foreground"
                dy={8}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                width={35}
                fontSize={11}
                tick={{
                  fill: "currentColor",
                }}
                className="text-muted-foreground"
              />

              <Tooltip
                cursor={{
                  stroke: "currentColor",
                  strokeOpacity: 0.12,
                  strokeDasharray: "4 4",
                }}
                content={<CustomTooltip />}
              />

              <Area
                type="monotone"
                dataKey="completed"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#appointmentCompleted)"
                dot={false}
                activeDot={{
                  r: 4,
                  strokeWidth: 2,
                  stroke: "#10b981",
                  fill: "hsl(var(--background))",
                }}
                animationDuration={900}
              />

              <Area
                type="monotone"
                dataKey="scheduled"
                stroke="hsl(var(--primary))"
                strokeWidth={2.5}
                fill="url(#appointmentScheduled)"
                dot={false}
                activeDot={{
                  r: 4,
                  strokeWidth: 2,
                  stroke: "hsl(var(--primary))",
                  fill: "hsl(var(--background))",
                }}
                animationDuration={900}
              />

              <Area
                type="monotone"
                dataKey="cancelled"
                stroke="#ef4444"
                strokeWidth={2}
                fill="url(#appointmentCancelled)"
                dot={false}
                activeDot={{
                  r: 4,
                  strokeWidth: 2,
                  stroke: "#ef4444",
                  fill: "hsl(var(--background))",
                }}
                animationDuration={900}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 pt-2 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-xs text-muted-foreground">
            Completed
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="text-xs text-muted-foreground">
            Scheduled
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          <span className="text-xs text-muted-foreground">
            Cancelled
          </span>
        </div>
      </div>

      {/* Stats */}
      <div
        className="
          mt-5
          grid
          grid-cols-1
          gap-2.5
          border-t
          border-border/70
          bg-background/30
          p-4
          sm:grid-cols-3
          sm:p-5
        "
      >
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={analytics.summary.completed}
          iconClassName="bg-emerald-500/10 text-emerald-500"
          glowClassName="bg-emerald-500"
        />

        <StatCard
          icon={CalendarClock}
          label="Scheduled"
          value={analytics.summary.scheduled}
          iconClassName="bg-primary/10 text-primary"
          glowClassName="bg-primary"
        />

        <StatCard
          icon={XCircle}
          label="Cancelled"
          value={analytics.summary.cancelled}
          iconClassName="bg-red-500/10 text-red-500"
          glowClassName="bg-red-500"
        />
      </div>
    </motion.section>
  );
}
