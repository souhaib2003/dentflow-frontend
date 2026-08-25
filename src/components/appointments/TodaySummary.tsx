import {
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  CircleDot,
  XCircle,
} from "lucide-react";

import type { CalendarAppointment } from "./AppointmentCalendar";

interface AppointmentTodaySummaryProps {
  appointments: CalendarAppointment[];
}

function getTodayDate() {
  return new Date().toLocaleDateString("en-GB");
}

export default function AppointmentTodaySummary({
  appointments,
}: AppointmentTodaySummaryProps) {
  const todayAppointments = appointments.filter(
    (appointment) =>
      appointment.date === getTodayDate()
  );

  const total = todayAppointments.length;

  const completed = todayAppointments.filter(
    (appointment) =>
      appointment.status === "completed"
  ).length;

  const waiting = todayAppointments.filter(
    (appointment) =>
      appointment.status === "waiting"
  ).length;

  const inProgress = todayAppointments.filter(
    (appointment) =>
      appointment.status === "in_progress"
  ).length;

  const cancelled = todayAppointments.filter(
    (appointment) =>
      appointment.status === "cancelled"
  ).length;

  const summaryItems = [
    {
      label: "Completed",
      value: completed,
      icon: CheckCircle2,
      iconClass: "text-emerald-600",
      bgClass: "bg-emerald-500/10",
    },
    {
      label: "Waiting",
      value: waiting,
      icon: Clock3,
      iconClass: "text-amber-600",
      bgClass: "bg-amber-500/10",
    },
    {
      label: "In Progress",
      value: inProgress,
      icon: CircleDot,
      iconClass: "text-violet-600",
      bgClass: "bg-violet-500/10",
    },
    {
      label: "Cancelled",
      value: cancelled,
      icon: XCircle,
      iconClass: "text-red-600",
      bgClass: "bg-red-500/10",
    },
  ];

  return (
    <aside className="overflow-hidden rounded-xl border border-border bg-card">
      {/* HEADER */}
      <div className="border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
            <CalendarCheck2 className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Today's Summary
            </h2>

            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Overview of today's appointments
            </p>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="space-y-4 p-5">
        {/* TOTAL */}
        <div className="rounded-xl border border-border bg-muted/20 p-4 transition-colors hover:bg-muted/30">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Total Appointments
              </p>

              <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
                {total}
              </p>

              <p className="mt-0.5 text-[11px] text-muted-foreground">
                scheduled for today
              </p>
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
              <CalendarCheck2 className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* STATUS BREAKDOWN */}
        <div className="rounded-xl border border-border bg-background">
          {summaryItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className={[
                  "flex items-center justify-between gap-3 px-3.5 py-3",
                  index !== summaryItems.length - 1
                    ? "border-b border-border/70"
                    : "",
                  "transition-colors hover:bg-muted/30",
                ].join(" ")}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.bgClass}`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${item.iconClass}`}
                    />
                  </div>

                  <span className="truncate text-xs font-medium text-foreground">
                    {item.label}
                  </span>
                </div>

                <span className="text-sm font-semibold text-foreground">
                  {item.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}