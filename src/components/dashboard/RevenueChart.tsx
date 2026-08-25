import { Link } from "@tanstack/react-router";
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
  Wallet,
  CreditCard,
  Landmark,
  ArrowUpRight,
} from "lucide-react";
import { motion } from "framer-motion";

import { useDashboard } from "@/hooks/useDashboard";

export default function RevenueChart() {
  const { data, loading } = useDashboard();

  const revenue = data?.revenue;
  const breakdown = revenue?.breakdown;

  if (loading || !revenue) {
    return (
      <div className="h-[430px] animate-pulse rounded-3xl bg-slate-100" />
    );
  }

  const growth = Number(revenue.growth ?? 0);

  return (
    <div
      className="
        relative
        flex
        h-full
        w-full
        flex-col
        overflow-hidden
        rounded-3xl
        border
        border-slate-200/80
        bg-white
        shadow-sm
        transition-shadow
        duration-300
        hover:shadow-md
      "
    >
      {/* Soft background glow */}

      <div
        className="
          pointer-events-none
          absolute
          -right-20
          -top-20
          h-40
          w-40
          rounded-full
          bg-blue-500/5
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
          gap-4
          border-b
          border-slate-100
          px-5
          py-4
          sm:px-6
          sm:py-5
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-2xl
              bg-blue-50
              text-blue-600
            "
          >
            <Wallet className="h-[18px] w-[18px]" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
              Revenue
            </h2>

            <p className="mt-0.5 text-xs text-slate-400">
              Last 7 days
            </p>
          </div>
        </div>

        <Link
          to="/billing"
          className="
            flex
            shrink-0
            items-center
            gap-1.5
            rounded-xl
            border
            border-slate-200
            px-2.5
            py-2
            text-xs
            font-medium
            text-slate-500
            transition-colors
            hover:border-blue-200
            hover:bg-blue-50
            hover:text-blue-600
          "
        >
          <span className="hidden sm:inline">
            View Details
          </span>

          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Main Revenue */}

      <div className="relative px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex flex-wrap items-end gap-3">
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="
              text-2xl
              font-bold
              tracking-tight
              text-slate-900
              sm:text-3xl
            "
          >
            {Number(revenue.all_time ?? 0).toLocaleString()}{" "}
            <span className="text-base font-semibold text-slate-400 sm:text-lg">
              MAD
            </span>
          </motion.h1>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <span
            className={`
              inline-flex
              items-center
              rounded-full
              px-2
              py-1
              text-[11px]
              font-semibold
              ${
                growth >= 0
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-red-50 text-red-600"
              }
            `}
          >
            {growth >= 0 ? "↑" : "↓"} {Math.abs(growth)}%
          </span>

          <span className="text-xs text-slate-400">
            vs yesterday
          </span>
        </div>
      </div>

      {/* Chart */}

      <motion.div
        className="
          relative
          mt-5
          h-52
          w-full
          px-3
          sm:mt-6
          sm:h-56
          sm:px-5
        "
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.1,
          duration: 0.45,
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={revenue.chart}
            margin={{
              top: 8,
              right: 4,
              left: -12,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="revenueGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#2563eb"
                  stopOpacity={0.16}
                />

                <stop
                  offset="100%"
                  stopColor="#2563eb"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="#f1f5f9"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              fontSize={11}
              tick={{
                fill: "#94a3b8",
              }}
              dy={6}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              width={42}
              fontSize={11}
              tick={{
                fill: "#94a3b8",
              }}
            />

            <Tooltip
              contentStyle={{
                borderRadius: "14px",
                border: "1px solid #e2e8f0",
                background: "#ffffff",
                boxShadow:
                  "0 12px 30px rgba(15, 23, 42, 0.08)",
                fontSize: "12px",
              }}
              labelStyle={{
                color: "#0f172a",
                fontWeight: 600,
                marginBottom: 4,
              }}
              formatter={(value: number) => [
                `${Number(value).toLocaleString()} MAD`,
                "Revenue",
              ]}
              cursor={{
                stroke: "#cbd5e1",
                strokeDasharray: "4 4",
              }}
            />

            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#2563eb"
              strokeWidth={2.5}
              fill="url(#revenueGradient)"
              dot={false}
              activeDot={{
                r: 4,
                strokeWidth: 2,
                fill: "#ffffff",
                stroke: "#2563eb",
              }}
              animationDuration={1000}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Payment Breakdown */}

      <div
        className="
          mt-2
          grid
          grid-cols-3
          gap-2
          border-t
          border-slate-100
          px-4
          py-4
          sm:gap-3
          sm:px-6
          sm:py-5
        "
      >
        {/* Cash */}

        <div
          className="
            min-w-0
            rounded-2xl
            bg-slate-50/80
            p-2.5
            sm:p-3
          "
        >
          <div className="flex items-center gap-1.5">
            <Wallet className="h-3.5 w-3.5 shrink-0 text-emerald-500 sm:h-4 sm:w-4" />

            <span className="truncate text-[10px] font-medium text-slate-400 sm:text-xs">
              Cash
            </span>
          </div>

          <p className="mt-1.5 truncate text-xs font-semibold text-slate-800 sm:text-sm">
            {Number(breakdown?.cash ?? 0).toLocaleString()}
            <span className="ml-1 text-[10px] font-medium text-slate-400">
              MAD
            </span>
          </p>
        </div>

        {/* Card */}

        <div
          className="
            min-w-0
            rounded-2xl
            bg-slate-50/80
            p-2.5
            sm:p-3
          "
        >
          <div className="flex items-center gap-1.5">
            <CreditCard className="h-3.5 w-3.5 shrink-0 text-blue-500 sm:h-4 sm:w-4" />

            <span className="truncate text-[10px] font-medium text-slate-400 sm:text-xs">
              Card
            </span>
          </div>

          <p className="mt-1.5 truncate text-xs font-semibold text-slate-800 sm:text-sm">
            {Number(breakdown?.card ?? 0).toLocaleString()}
            <span className="ml-1 text-[10px] font-medium text-slate-400">
              MAD
            </span>
          </p>
        </div>

        {/* Bank */}

        <div
          className="
            min-w-0
            rounded-2xl
            bg-slate-50/80
            p-2.5
            sm:p-3
          "
        >
          <div className="flex items-center gap-1.5">
            <Landmark className="h-3.5 w-3.5 shrink-0 text-violet-500 sm:h-4 sm:w-4" />

            <span className="truncate text-[10px] font-medium text-slate-400 sm:text-xs">
              Bank
            </span>
          </div>

          <p className="mt-1.5 truncate text-xs font-semibold text-slate-800 sm:text-sm">
            {Number(breakdown?.bank ?? 0).toLocaleString()}
            <span className="ml-1 text-[10px] font-medium text-slate-400">
              MAD
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}