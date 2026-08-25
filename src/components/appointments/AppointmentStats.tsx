
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  CircleCheck,
} from "lucide-react";

import KpiCard from "@/components/dashboard/KpiCard";

import type { CalendarAppointment } from "./AppointmentCalendar";

interface AppointmentStatsProps {
  appointments: CalendarAppointment[];
}

function getTodayDate() {
  return new Date().toLocaleDateString("en-GB");
}

export default function AppointmentStats({
  appointments,
}: AppointmentStatsProps) {
  const total = appointments.length;

  const today = getTodayDate();

  const todayAppointments = appointments.filter(
    (appointment) => appointment.date === today
  ).length;

  const confirmed = appointments.filter(
    (appointment) => appointment.status === "confirmed"
  ).length;

  const completed = appointments.filter(
    (appointment) => appointment.status === "completed"
  ).length;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {/* Appointments */}
      <KpiCard
        title="Appointments"
        value={total}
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
            <span className="text-xs font-medium text-blue-600">
              ● {todayAppointments} Today
            </span>

            <span className="text-xs text-muted-foreground">
              ·
            </span>

            <span className="text-xs font-medium text-emerald-600">
              {confirmed} Confirmed
            </span>
          </>
        }
      />

      {/* Today */}
      <KpiCard
        title="Today"
        value={todayAppointments}
        icon={Clock3}
        iconClassName="
          bg-amber-500/10
          text-amber-600
        "
        cardClassName="
          bg-amber-50/40
          dark:bg-amber-500/[0.04]
        "
        badges={
          <span className="text-xs font-medium text-amber-600">
            ● {todayAppointments} Appointments today
          </span>
        }
      />

      {/* Confirmed */}
      <KpiCard
        title="Confirmed"
        value={confirmed}
        icon={CheckCircle2}
        iconClassName="
          bg-emerald-500/10
          text-emerald-600
        "
        cardClassName="
          bg-emerald-50/40
          dark:bg-emerald-500/[0.04]
        "
        badges={
          <span className="text-xs font-medium text-emerald-600">
            ● {confirmed} Confirmed appointments
          </span>
        }
      />

      {/* Completed */}
      <KpiCard
        title="Completed"
        value={completed}
        icon={CircleCheck}
        iconClassName="
          bg-violet-500/10
          text-violet-600
        "
        cardClassName="
          bg-violet-50/40
          dark:bg-violet-500/[0.04]
        "
        badges={
          <span className="text-xs font-medium text-violet-600">
            ● {completed} Completed appointments
          </span>
        }
      />
    </div>
  );
}
