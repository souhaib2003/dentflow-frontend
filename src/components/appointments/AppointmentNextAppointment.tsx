import {
  ArrowRight,
  CalendarClock,
  Clock3,
  UserRound,
  Stethoscope,
} from "lucide-react";

import type { CalendarAppointment } from "./AppointmentCalendar";

interface AppointmentNextAppointmentProps {
  appointments: CalendarAppointment[];
}

function getTodayDate() {
  return new Date().toLocaleDateString("en-GB");
}

function getMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

export default function AppointmentNextAppointment({
  appointments,
}: AppointmentNextAppointmentProps) {
  const today = getTodayDate();

  const now = new Date();

  const currentMinutes =
    now.getHours() * 60 + now.getMinutes();

  const nextAppointment = appointments
    .filter(
      (appointment) =>
        appointment.date === today &&
        appointment.status !== "cancelled" &&
        appointment.status !== "completed" &&
        getMinutes(appointment.start) >= currentMinutes
    )
    .sort(
      (a, b) =>
        getMinutes(a.start) -
        getMinutes(b.start)
    )[0];

  return (
    <aside className="overflow-hidden rounded-xl border border-border bg-card">
      {/* =====================================================
          HEADER
      ====================================================== */}
      <div className="border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
            <CalendarClock className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Next Appointment
            </h2>

            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Your next patient today
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================
          CONTENT
      ====================================================== */}
      <div className="p-5">
        {!nextAppointment ? (
          /* =================================================
             EMPTY STATE
          ================================================== */
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/10 px-5 py-9 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted">
              <CalendarClock className="h-5 w-5 text-muted-foreground" />
            </div>

            <p className="text-sm font-semibold text-foreground">
              No upcoming appointments
            </p>

            <p className="mt-1 max-w-[220px] text-xs leading-5 text-muted-foreground">
              You're all clear for the rest of today.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* =================================================
                TIME / STATUS
            ================================================== */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-3xl font-bold tracking-tight text-foreground">
                  {nextAppointment.start}
                </p>

                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Clock3 className="h-3.5 w-3.5" />

                  <span>
                    Until {nextAppointment.end}
                  </span>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1.5 text-[10px] font-semibold text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />

                Upcoming
              </span>
            </div>

            {/* =================================================
                PATIENT CARD
            ================================================== */}
            <div className="rounded-xl border border-border bg-muted/20 p-4 transition-colors hover:bg-muted/30">
              <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
                  <UserRound className="h-5 w-5" />
                </div>

                {/* Patient */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {nextAppointment.patient}
                  </p>

                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {nextAppointment.treatment}
                  </p>
                </div>
              </div>
            </div>

            {/* =================================================
                DETAILS
            ================================================== */}
            <div className="rounded-xl border border-border bg-background">
              {/* TIME */}
              <div className="flex items-center gap-3 border-b border-border/70 px-3.5 py-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Clock3 className="h-3.5 w-3.5 text-muted-foreground" />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Time
                  </p>

                  <p className="mt-0.5 text-xs font-semibold text-foreground">
                    {nextAppointment.start} –{" "}
                    {nextAppointment.end}
                  </p>
                </div>
              </div>

              {/* DOCTOR */}
              <div className="flex items-center gap-3 px-3.5 py-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Stethoscope className="h-3.5 w-3.5 text-muted-foreground" />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Doctor
                  </p>

                  <p className="mt-0.5 truncate text-xs font-semibold text-foreground">
                    {nextAppointment.doctor}
                  </p>
                </div>
              </div>
            </div>

            {/* =================================================
                ACTION
            ================================================== */}
            <button
              type="button"
              className="group flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-xs font-semibold text-foreground transition-all hover:bg-muted active:scale-[0.98]"
            >
              View Appointment

              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}