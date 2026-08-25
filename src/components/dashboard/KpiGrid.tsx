import KpiCard from "./KpiCard";

import { useDashboard } from "@/hooks/useDashboard";

import {
  CalendarClock,
  DollarSign,
  Users,
  Wallet,
} from "lucide-react";

export default function KpiGrid() {
  const { data, loading } = useDashboard();

  // Loading state
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[...Array(4)].map((_, index) => (
          <div
            key={index}
            className="
              h-[170px]
              animate-pulse
              rounded-2xl
              border
              border-border
              bg-muted/40
            "
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {/* Appointments */}
      <KpiCard
        title="Appointments"
        value={data?.appointments.total ?? 0}
        icon={CalendarClock}
        iconClassName="
          bg-blue-500/10
          text-blue-600
        "
        cardClassName="
          bg-blue-50/40
          dark:bg-blue-500/[0.04]
        "
        badges={
          <>
            <span className="text-xs font-medium text-emerald-600">
              ● {data?.appointments.confirmed ?? 0} Confirmed
            </span>

            <span className="text-xs text-muted-foreground">
              ·
            </span>

            <span className="text-xs font-medium text-amber-600">
              {data?.appointments.waiting ?? 0} Waiting
            </span>
          </>
        }
      />

      {/* Revenue */}
      <KpiCard
        title="Revenue"
        value={`${Number(
          data?.revenue.all_time ?? 0,
        ).toLocaleString()} MAD`}
        icon={DollarSign}
        iconClassName="
          bg-emerald-500/10
          text-emerald-600
        "
        cardClassName="
          bg-emerald-50/40
          dark:bg-emerald-500/[0.04]
        "
        badges={
          data?.revenue.growth > 0 ? (
            <>
              <span className="text-xs font-medium text-emerald-600">
                ↑ {data.revenue.growth}%
              </span>

              <span className="text-xs text-muted-foreground">
                vs yesterday
              </span>
            </>
          ) : data?.revenue.growth < 0 ? (
            <>
              <span className="text-xs font-medium text-red-600">
                ↓ {Math.abs(data.revenue.growth)}%
              </span>

              <span className="text-xs text-muted-foreground">
                vs yesterday
              </span>
            </>
          ) : (
            <span className="text-xs text-muted-foreground">
              No change today
            </span>
          )
        }
      />

      {/* Patients */}
      <KpiCard
        title="Patients"
        value={data?.patients.total ?? 0}
        icon={Users}
        iconClassName="
          bg-violet-500/10
          text-violet-600
        "
        cardClassName="
          bg-violet-50/40
          dark:bg-violet-500/[0.04]
        "
        badges={
          <>
            <span className="text-xs font-medium text-emerald-600">
              ● {data?.patients.new_this_month ?? 0} New
            </span>

            <span className="text-xs text-muted-foreground">
              ·
            </span>

            <span className="text-xs font-medium text-blue-600">
              {data?.patients.follow_ups ?? 0} Follow-ups
            </span>
          </>
        }
      />

      {/* Outstanding */}
      <KpiCard
        title="Outstanding"
        value={`${Number(
          data?.invoices.outstanding ?? 0,
        ).toLocaleString()} MAD`}
        icon={Wallet}
        iconClassName="
          bg-amber-500/10
          text-amber-600
        "
        cardClassName="
          bg-amber-50/40
          dark:bg-amber-500/[0.04]
        "
        badges={
          <>
            <span className="text-xs font-medium text-red-600">
              ● {data?.invoices.overdue ?? 0} Overdue
            </span>

            <span className="text-xs text-muted-foreground">
              ·
            </span>

            <span className="text-xs font-medium text-amber-600">
              {data?.invoices.due_today ?? 0} Due today
            </span>
          </>
        }
      />
    </div>
  );
}