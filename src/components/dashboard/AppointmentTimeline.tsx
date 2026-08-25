import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
} from "lucide-react";

import { useDashboard } from "@/hooks/useDashboard";

function statusClass(status: string) {
  switch (status) {
    case "confirmed":
      return "bg-emerald-50 text-emerald-700 border-emerald-100";

    case "scheduled":
      return "bg-amber-50 text-amber-700 border-amber-100";

    case "completed":
      return "bg-blue-50 text-blue-700 border-blue-100";

    case "cancelled":
      return "bg-red-50 text-red-700 border-red-100";

    case "no_show":
      return "bg-slate-100 text-slate-600 border-slate-200";

    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatPeriod(date: string) {
  const hours = new Date(date).getHours();
  return hours >= 12 ? "PM" : "AM";
}

function getDuration(start: string, end: string) {
  const duration =
    (new Date(end).getTime() - new Date(start).getTime()) / 60000;

  return `${Math.max(0, Math.round(duration))} min`;
}

function formatStatus(status: string) {
  return status
    .replace("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function AppointmentTimeline() {
  const { data, loading } = useDashboard();

  const appointments = data?.today_appointments ?? [];

  if (loading) {
    return (
      <div className="h-full min-h-[430px] animate-pulse rounded-3xl border border-border bg-surface" />
    );
  }

  const visibleAppointments = appointments.slice(0, 4);
  const remaining = Math.max(
    appointments.length - visibleAppointments.length,
    0,
  );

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

            <CalendarDays className="relative h-5 w-5" />
          </div>

          <div>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Today's Appointments
            </h2>

            <p className="mt-0.5 text-xs text-muted-foreground">
              {appointments.length}{" "}
              {appointments.length === 1
                ? "appointment"
                : "appointments"}{" "}
              scheduled today
            </p>
          </div>
        </div>

        <Link
          to="/appointments"
          className="
            hidden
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
            sm:block
          "
        >
          View all
        </Link>
      </div>

      {/* Empty State */}
      {appointments.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <CalendarDays className="h-5 w-5" />
          </div>

          <h3 className="text-sm font-semibold text-foreground">
            No appointments today
          </h3>

          <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            Your schedule is clear for today.
          </p>

          <Link
            to="/appointments"
            className="
              mt-4
              inline-flex
              items-center
              gap-1.5
              rounded-xl
              bg-primary
              px-3.5
              py-2
              text-xs
              font-medium
              text-primary-foreground
              transition
              hover:opacity-90
            "
          >
            Schedule appointment
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <>
          {/* Appointment List */}
          <div className="divide-y divide-border/60">
            {visibleAppointments.map((appointment: any) => (
              <div
                key={appointment.id}
                className="
                  group/appointment
                  flex
                  items-center
                  gap-4
                  px-5
                  py-4
                  transition-colors
                  hover:bg-muted/40
                  sm:px-6
                "
              >
                {/* Time */}
                <div className="w-[58px] shrink-0">
                  <div className="text-sm font-semibold tracking-tight text-foreground">
                    {formatTime(appointment.starts_at)}
                  </div>

                  <div className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                    {formatPeriod(appointment.starts_at)}
                  </div>
                </div>

                {/* Patient */}
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {/* Avatar */}
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-full
                      bg-primary-soft
                      text-sm
                      font-semibold
                      text-primary
                    "
                  >
                    {appointment.patient?.first_name
                      ?.charAt(0)
                      ?.toUpperCase() ?? "P"}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {appointment.patient?.first_name}{" "}
                      {appointment.patient?.last_name}
                    </h3>

                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="max-w-[150px] truncate">
                        {appointment.reason ||
                          "General Consultation"}
                      </span>

                      <span className="h-1 w-1 shrink-0 rounded-full bg-border" />

                      <span className="flex shrink-0 items-center gap-1">
                        <Clock3 className="h-3 w-3" />
                        {getDuration(
                          appointment.starts_at,
                          appointment.ends_at,
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status + Action */}
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`
                      hidden
                      rounded-full
                      border
                      px-2.5
                      py-1
                      text-[11px]
                      font-medium
                      sm:inline-flex
                      ${statusClass(appointment.status)}
                    `}
                  >
                    {formatStatus(appointment.status)}
                  </span>

                  <button
                    type="button"
                    aria-label={`Open appointment for ${appointment.patient?.first_name ?? "patient"}`}
                    className="
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-lg
                      border
                      border-border
                      bg-background
                      text-muted-foreground
                      transition-all
                      hover:border-primary/30
                      hover:bg-primary-soft
                      hover:text-primary
                      active:scale-95
                    "
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          {remaining > 0 && (
            <div
              className="
                mt-auto
                flex
                items-center
                justify-center
                border-t
                border-border/70
                px-6
                py-4
              "
            >
              <Link
                to="/appointments"
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  text-xs
                  font-medium
                  text-primary
                  transition
                  hover:gap-2
                "
              >
                View {remaining} more{" "}
                {remaining === 1
                  ? "appointment"
                  : "appointments"}

                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {remaining === 0 && (
            <div
              className="
                mt-auto
                border-t
                border-border/60
                px-6
                py-3
                text-center
                text-[11px]
                text-muted-foreground
              "
            >
              Showing today's schedule
            </div>
          )}
        </>
      )}
    </div>
  );
}