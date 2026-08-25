import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Download,
  FileText,
  PieChart,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  AppShell,
  PageHeader,
} from "@/components/dental/AppShell";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      {
        title: "Reports — DentFlow",
      },
      {
        name: "description",
        content:
          "Analyze your dental clinic performance with DentFlow reports.",
      },
    ],
  }),
  component: ReportsPage,
});

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type Period =
  | "this-month"
  | "last-month"
  | "last-3-months"
  | "this-year";

/* -------------------------------------------------------------------------- */
/* CHART COLORS                                                               */
/* -------------------------------------------------------------------------- */

/*
 * Important:
 * We DON'T use CSS variables for chart colors.
 * This prevents Recharts from falling back to black
 * if --primary / --border aren't resolved correctly.
 */

const CHART_COLORS = {
  primary: "#2563EB",
  primaryLight: "#60A5FA",
  emerald: "#10B981",
  amber: "#F59E0B",
  rose: "#F43F5E",
  violet: "#8B5CF6",
  cyan: "#06B6D4",
  slate: "#94A3B8",
};

const STATUS_COLORS = [
  CHART_COLORS.emerald,
  CHART_COLORS.primary,
  CHART_COLORS.amber,
  CHART_COLORS.rose,
];

/* -------------------------------------------------------------------------- */
/* DATA                                                                       */
/* -------------------------------------------------------------------------- */

const revenueData = [
  { month: "Jan", revenue: 42000 },
  { month: "Feb", revenue: 46500 },
  { month: "Mar", revenue: 51000 },
  { month: "Apr", revenue: 48500 },
  { month: "May", revenue: 57000 },
  { month: "Jun", revenue: 62500 },
  { month: "Jul", revenue: 59800 },
  { month: "Aug", revenue: 68400 },
];

const appointmentData = [
  {
    month: "Jan",
    completed: 142,
    cancelled: 18,
    noShow: 7,
  },
  {
    month: "Feb",
    completed: 158,
    cancelled: 14,
    noShow: 8,
  },
  {
    month: "Mar",
    completed: 171,
    cancelled: 16,
    noShow: 6,
  },
  {
    month: "Apr",
    completed: 165,
    cancelled: 21,
    noShow: 9,
  },
  {
    month: "May",
    completed: 179,
    cancelled: 17,
    noShow: 7,
  },
  {
    month: "Jun",
    completed: 186,
    cancelled: 13,
    noShow: 5,
  },
  {
    month: "Jul",
    completed: 192,
    cancelled: 15,
    noShow: 6,
  },
  {
    month: "Aug",
    completed: 204,
    cancelled: 11,
    noShow: 4,
  },
];

const patientGrowthData = [
  { month: "Jan", patients: 18 },
  { month: "Feb", patients: 24 },
  { month: "Mar", patients: 31 },
  { month: "Apr", patients: 28 },
  { month: "May", patients: 37 },
  { month: "Jun", patients: 42 },
  { month: "Jul", patients: 46 },
  { month: "Aug", patients: 53 },
];

const treatmentData = [
  { name: "Cleaning", value: 128 },
  { name: "Root Canal", value: 74 },
  { name: "Filling", value: 92 },
  { name: "Extraction", value: 46 },
  { name: "Crown", value: 38 },
  { name: "Implant", value: 24 },
];

const appointmentStatusData = [
  {
    name: "Completed",
    value: 204,
  },
  {
    name: "Scheduled",
    value: 47,
  },
  {
    name: "Cancelled",
    value: 11,
  },
  {
    name: "No-show",
    value: 4,
  },
];

/* -------------------------------------------------------------------------- */
/* SMALL COMPONENTS                                                           */
/* -------------------------------------------------------------------------- */

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  positive = true,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof BarChart3;
  trend: string;
  positive?: boolean;
}) {
  return (
    <div
      className="
        group relative overflow-hidden
        rounded-2xl border border-border
        bg-card p-5
        shadow-soft
        transition-all duration-300
        hover:-translate-y-0.5
        hover:shadow-lg
      "
    >
      <div
        className="
          pointer-events-none absolute
          -right-10 -top-10
          h-28 w-28
          rounded-full
          bg-primary/10
          blur-3xl
          opacity-0
          transition-opacity
          group-hover:opacity-100
        "
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div
            className="
              flex h-10 w-10
              items-center justify-center
              rounded-xl
              bg-primary-soft
              text-primary
            "
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>

          <span
            className={`
              inline-flex items-center gap-1
              rounded-full
              px-2 py-1
              text-[9px]
              font-bold
              ${
                positive
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-red-500/10 text-red-600"
              }
            `}
          >
            {positive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}

            {trend}
          </span>
        </div>

        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {title}
        </p>

        <p className="mt-1 text-2xl font-bold tracking-tight">
          {value}
        </p>

        <p className="mt-1 text-[10px] text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  description,
  children,
  icon: Icon = BarChart3,
  action,
  className = "",
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  icon?: typeof BarChart3;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`
        overflow-hidden
        rounded-2xl
        border border-border
        bg-card
        shadow-soft
        ${className}
      `}
    >
      <div
        className="
          flex flex-col
          gap-3
          border-b border-border
          px-5 py-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-9 w-9
              shrink-0
              items-center justify-center
              rounded-xl
              bg-primary-soft
              text-primary
            "
          >
            <Icon className="h-4 w-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              {title}
            </h3>

            <p className="mt-0.5 text-[10px] text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        {action}
      </div>

      <div className="p-4 sm:p-5">
        {children}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* CUSTOM TOOLTIP                                                             */
/* -------------------------------------------------------------------------- */

function ChartTooltip({
  active,
  payload,
  label,
}: any) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div
      className="
        min-w-[150px]
        rounded-xl
        border border-border
        bg-card
        px-3 py-2.5
        shadow-xl
      "
    >
      <p className="mb-2 text-[10px] font-semibold text-muted-foreground">
        {label}
      </p>

      <div className="space-y-1.5">
        {payload.map((item: any) => (
          <div
            key={item.dataKey}
            className="flex items-center justify-between gap-6"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    item.color ||
                    CHART_COLORS.primary,
                }}
              />

              <span className="text-[10px] text-muted-foreground">
                {item.name}
              </span>
            </div>

            <span className="text-[11px] font-bold">
              {item.dataKey === "revenue"
                ? `${Number(
                    item.value,
                  ).toLocaleString()} MAD`
                : Number(
                    item.value,
                  ).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* REPORTS PAGE                                                               */
/* -------------------------------------------------------------------------- */

function ReportsPage() {
  const [period, setPeriod] =
    useState<Period>("this-year");

  const periodLabel = useMemo(() => {
    switch (period) {
      case "this-month":
        return "This month";

      case "last-month":
        return "Last month";

      case "last-3-months":
        return "Last 3 months";

      default:
        return "This year";
    }
  }, [period]);

  const totalRevenue = revenueData.reduce(
    (sum, item) => sum + item.revenue,
    0,
  );

  const totalAppointments =
    appointmentStatusData.reduce(
      (sum, item) => sum + item.value,
      0,
    );

  const totalPatients =
    patientGrowthData.reduce(
      (sum, item) => sum + item.patients,
      0,
    );

  return (
    <AppShell>
      <PageHeader
        title="Reports"
        description="Understand your clinic performance and make better decisions."
      />

      <div className="space-y-6">
        {/* ================================================================== */}
        {/* HERO                                                               */}
        {/* ================================================================== */}

        <section
          className="
            relative overflow-hidden
            rounded-[28px]
            border border-border
            bg-card
            shadow-soft
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -right-20
              -top-28
              h-72 w-72
              rounded-full
              bg-primary/15
              blur-3xl
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              -bottom-24
              left-1/3
              h-52 w-52
              rounded-full
              bg-primary/10
              blur-3xl
            "
          />

          <div
            className="
              relative
              flex flex-col
              gap-5
              p-5
              sm:p-6
              lg:flex-row
              lg:items-center
              lg:justify-between
            "
          >
            <div className="flex items-start gap-4">
              <div
                className="
                  flex h-12 w-12
                  shrink-0
                  items-center justify-center
                  rounded-2xl
                  bg-primary
                  text-primary-foreground
                  shadow-glow
                "
              >
                <BarChart3 className="h-5 w-5" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold tracking-tight">
                    Clinic performance
                  </h2>

                  <span
                    className="
                      inline-flex items-center gap-1
                      rounded-full
                      bg-emerald-500/10
                      px-2 py-1
                      text-[9px]
                      font-bold
                      text-emerald-600
                    "
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Live analytics
                  </span>
                </div>

                <p className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground">
                  Track revenue, appointments,
                  patients and treatments from
                  one centralized analytics view.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <select
                  value={period}
                  onChange={(event) =>
                    setPeriod(
                      event.target.value as Period,
                    )
                  }
                  className="
                    h-10
                    w-full
                    appearance-none
                    rounded-xl
                    border border-border
                    bg-background
                    px-3
                    pr-9
                    text-xs
                    font-semibold
                    outline-none
                    transition
                    focus:border-primary/50
                    focus:ring-4
                    focus:ring-primary/10
                    sm:w-40
                  "
                >
                  <option value="this-month">
                    This month
                  </option>

                  <option value="last-month">
                    Last month
                  </option>

                  <option value="last-3-months">
                    Last 3 months
                  </option>

                  <option value="this-year">
                    This year
                  </option>
                </select>

                <ChevronDown
                  className="
                    pointer-events-none
                    absolute right-3
                    top-1/2
                    h-3.5 w-3.5
                    -translate-y-1/2
                    text-muted-foreground
                  "
                />
              </div>

              <button
                type="button"
                className="
                  inline-flex
                  h-10
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border border-border
                  bg-background
                  px-4
                  text-xs
                  font-semibold
                  transition
                  hover:bg-muted
                "
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            </div>
          </div>
        </section>

        {/* ================================================================== */}
        {/* KPI                                                                */}
        {/* ================================================================== */}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total revenue"
            value={`${(
              totalRevenue / 1000
            ).toFixed(1)}K MAD`}
            description={`${periodLabel} revenue`}
            icon={CircleDollarSign}
            trend="+12.8%"
          />

          <StatCard
            title="Appointments"
            value={totalAppointments.toLocaleString()}
            description="Total appointments"
            icon={CalendarDays}
            trend="+8.4%"
          />

          <StatCard
            title="New patients"
            value={totalPatients.toLocaleString()}
            description="Patients acquired"
            icon={Users}
            trend="+16.2%"
          />

          <StatCard
            title="Treatments"
            value="402"
            description="Completed treatments"
            icon={Stethoscope}
            trend="+9.6%"
          />
        </div>

        {/* ================================================================== */}
        {/* REVENUE                                                            */}
        {/* ================================================================== */}

        <ChartCard
          title="Revenue overview"
          description="Monthly clinic revenue performance"
          icon={CircleDollarSign}
          action={
            <span
              className="
                rounded-lg
                bg-muted/60
                px-2.5 py-1.5
                text-[9px]
                font-semibold
                text-muted-foreground
              "
            >
              {periodLabel}
            </span>
          }
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart
                data={revenueData}
                margin={{
                  top: 15,
                  right: 15,
                  left: -15,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fontSize: 10,
                    fill: "#64748B",
                  }}
                />

                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fontSize: 10,
                    fill: "#64748B",
                  }}
                  tickFormatter={(value) =>
                    `${value / 1000}K`
                  }
                />

                <Tooltip
                  cursor={{
                    stroke: CHART_COLORS.primaryLight,
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                  content={<ChartTooltip />}
                />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={3}
                  dot={false}
                  activeDot={{
                    r: 6,
                    fill: CHART_COLORS.primary,
                    stroke: "#FFFFFF",
                    strokeWidth: 3,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* ================================================================== */}
        {/* APPOINTMENTS + PATIENTS                                            */}
        {/* ================================================================== */}

        <div className="grid gap-6 xl:grid-cols-2">
          <ChartCard
            title="Appointment analytics"
            description="Completed, cancelled and no-show appointments"
            icon={CalendarDays}
          >
            <div className="h-[290px] w-full">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={appointmentData}
                  margin={{
                    top: 10,
                    right: 5,
                    left: -20,
                    bottom: 0,
                  }}
                  barGap={5}
                >
                  <CartesianGrid
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: "#64748B",
                    }}
                  />

                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: "#64748B",
                    }}
                  />

                  <Tooltip
                    cursor={{
                      fill: "rgba(37, 99, 235, 0.04)",
                    }}
                    content={<ChartTooltip />}
                  />

                  <Bar
                    dataKey="completed"
                    name="Completed"
                    fill={CHART_COLORS.emerald}
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="cancelled"
                    name="Cancelled"
                    fill={CHART_COLORS.amber}
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="noShow"
                    name="No-show"
                    fill={CHART_COLORS.rose}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 flex flex-wrap gap-4">
              <LegendItem
                color={CHART_COLORS.emerald}
                label="Completed"
              />

              <LegendItem
                color={CHART_COLORS.amber}
                label="Cancelled"
              />

              <LegendItem
                color={CHART_COLORS.rose}
                label="No-show"
              />
            </div>
          </ChartCard>

          <ChartCard
            title="Patient growth"
            description="New patients acquired each month"
            icon={Users}
          >
            <div className="h-[290px] w-full">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <LineChart
                  data={patientGrowthData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -20,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: "#64748B",
                    }}
                  />

                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: "#64748B",
                    }}
                  />

                  <Tooltip
                    cursor={{
                      stroke: CHART_COLORS.violet,
                      strokeWidth: 1,
                      strokeDasharray: "4 4",
                    }}
                    content={<ChartTooltip />}
                  />

                  <Line
                    type="monotone"
                    dataKey="patients"
                    name="New patients"
                    stroke={CHART_COLORS.violet}
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: CHART_COLORS.violet,
                      stroke: "#FFFFFF",
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 6,
                      fill: CHART_COLORS.violet,
                      stroke: "#FFFFFF",
                      strokeWidth: 3,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    CHART_COLORS.violet,
                }}
              />

              <span className="text-[10px] font-medium text-muted-foreground">
                New patients
              </span>
            </div>
          </ChartCard>
        </div>

        {/* ================================================================== */}
        {/* TREATMENTS + STATUS                                                */}
        {/* ================================================================== */}

        <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
          <ChartCard
            title="Treatment performance"
            description="Most performed treatments in the clinic"
            icon={Stethoscope}
          >
            <div className="h-[330px] w-full">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={treatmentData}
                  layout="vertical"
                  margin={{
                    top: 5,
                    right: 15,
                    left: 15,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: "#64748B",
                    }}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: "#475569",
                    }}
                    width={80}
                  />

                  <Tooltip
                    cursor={{
                      fill: "rgba(37, 99, 235, 0.04)",
                    }}
                    content={<ChartTooltip />}
                  />

                  <Bar
                    dataKey="value"
                    name="Treatments"
                    radius={[0, 7, 7, 0]}
                    barSize={22}
                  >
                    {treatmentData.map(
                      (entry, index) => (
                        <Cell
                          key={`treatment-${entry.name}`}
                          fill={
                            [
                              CHART_COLORS.primary,
                              CHART_COLORS.violet,
                              CHART_COLORS.cyan,
                              CHART_COLORS.emerald,
                              CHART_COLORS.amber,
                              CHART_COLORS.rose,
                            ][index]
                          }
                        />
                      ),
                    )}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Appointment status"
            description="Current appointment distribution"
            icon={PieChart}
          >
            <div className="relative h-[250px]">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <RechartsPieChart>
                  <Pie
                    data={appointmentStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={68}
                    outerRadius={96}
                    paddingAngle={4}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {appointmentStatusData.map(
                      (entry, index) => (
                        <Cell
                          key={`status-${entry.name}`}
                          fill={
                            STATUS_COLORS[index]
                          }
                        />
                      ),
                    )}
                  </Pie>

                  <Tooltip
                    content={<ChartTooltip />}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>

              <div
                className="
                  pointer-events-none
                  absolute
                  inset-0
                  flex
                  items-center
                  justify-center
                "
              >
                <div className="text-center">
                  <p className="text-2xl font-bold">
                    {totalAppointments}
                  </p>

                  <p className="text-[9px] font-medium text-muted-foreground">
                    Total
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {appointmentStatusData.map(
                (item, index) => (
                  <div
                    key={item.name}
                    className="
                      flex
                      items-center
                      justify-between
                      rounded-xl
                      bg-muted/40
                      px-3
                      py-2.5
                      transition
                      hover:bg-muted/70
                    "
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            STATUS_COLORS[index],
                        }}
                      />

                      <span className="text-[10px] font-medium">
                        {item.name}
                      </span>
                    </div>

                    <span className="text-[10px] font-bold">
                      {item.value}
                    </span>
                  </div>
                ),
              )}
            </div>
          </ChartCard>
        </div>

        {/* ================================================================== */}
        {/* INSIGHT                                                            */}
        {/* ================================================================== */}

        <section
          className="
            relative overflow-hidden
            rounded-2xl
            border border-primary/15
            bg-primary-soft/40
            p-5
          "
        >
          <div
            className="
              absolute
              -right-10
              -top-10
              h-32
              w-32
              rounded-full
              bg-primary/10
              blur-3xl
            "
          />

          <div className="relative flex items-start gap-4">
            <div
              className="
                flex h-11 w-11
                shrink-0
                items-center justify-center
                rounded-xl
                bg-card
                text-primary
                shadow-sm
              "
            >
              <Sparkles className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold">
                  DentFlow insight
                </h3>

                <span
                  className="
                    rounded-full
                    bg-primary/10
                    px-2 py-0.5
                    text-[8px]
                    font-bold
                    uppercase
                    tracking-wider
                    text-primary
                  "
                >
                  Analytics
                </span>
              </div>

              <p className="mt-1 max-w-3xl text-xs leading-5 text-muted-foreground">
                Revenue is showing a positive
                trend while appointment
                cancellations remain low.
                Patient acquisition also
                increased during the latest
                months.
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================== */}
        {/* FOOTER                                                             */}
        {/* ================================================================== */}

        <div
          className="
            flex flex-col
            gap-2
            rounded-2xl
            border border-border
            bg-card
            px-4 py-3
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />

            <span className="text-[10px] font-medium text-muted-foreground">
              Reports updated for{" "}
              {periodLabel.toLowerCase()}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[9px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3 w-3" />
              Updated just now
            </span>

            <span className="inline-flex items-center gap-1">
              <FileText className="h-3 w-3" />
              Clinic analytics
            </span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

/* -------------------------------------------------------------------------- */
/* LEGEND                                                                     */
/* -------------------------------------------------------------------------- */

function LegendItem({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="h-2 w-2 rounded-full"
        style={{
          backgroundColor: color,
        }}
      />

      <span className="text-[10px] font-medium text-muted-foreground">
        {label}
      </span>
    </div>
  );
}