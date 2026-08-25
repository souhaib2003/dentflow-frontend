import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Plus,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  AppointmentDetailsDrawer,
  type AppointmentDetails,
} from "@/components/appointments/AppointmentDrawer";

import DeleteAppointmentDialog from "@/components/appointments/DeleteAppointmentDialog";
import CancelAppointmentDialog from "@/components/appointments/CancelAppointmentDialog";

type AppointmentStatus =
  | "confirmed"
  | "waiting"
  | "in_progress"
  | "cancelled"
  | "completed";

export type CalendarAppointment = {
  id: number;
  start: string;
  end: string;
  date: string;

  patient: string;
  phone?: string;
  treatment: string;
  doctor: string;
  status: AppointmentStatus;
  notes?: string;
};

interface AppointmentCalendarProps {
  appointments: CalendarAppointment[];
  loading?: boolean;

  onComplete?: (appointment: CalendarAppointment) => void;
  onCancel?: (appointment: CalendarAppointment) => void;
  onDelete?: (appointment: CalendarAppointment) => void;
  onEdit?: (appointment: CalendarAppointment) => void;
}

const CALENDAR_START_HOUR = 9;
const CALENDAR_END_HOUR = 17;
const HOUR_HEIGHT = 80;

const CALENDAR_START_MINUTES =
  CALENDAR_START_HOUR * 60;

const CALENDAR_END_MINUTES =
  CALENDAR_END_HOUR * 60;

const timeSlots = Array.from(
  {
    length:
      CALENDAR_END_HOUR -
      CALENDAR_START_HOUR +
      1,
  },
  (_, index) => {
    const hour = CALENDAR_START_HOUR + index;

    return `${String(hour).padStart(2, "0")}:00`;
  }
);

const statusStyles: Record<
  AppointmentStatus,
  {
    border: string;
    background: string;
    text: string;
    label: string;
  }
> = {
  confirmed: {
    border: "border-l-blue-500",
    background: "bg-blue-500/5",
    text: "text-blue-600",
    label: "Confirmed",
  },

  waiting: {
    border: "border-l-amber-500",
    background: "bg-amber-500/5",
    text: "text-amber-600",
    label: "Waiting",
  },

  in_progress: {
    border: "border-l-violet-500",
    background: "bg-violet-500/5",
    text: "text-violet-600",
    label: "In Progress",
  },

  cancelled: {
    border: "border-l-red-500",
    background: "bg-red-500/5",
    text: "text-red-600",
    label: "Cancelled",
  },

  completed: {
    border: "border-l-emerald-500",
    background: "bg-emerald-500/5",
    text: "text-emerald-600",
    label: "Completed",
  },
};

function getMinutes(time: string) {
  const [hours, minutes] = time
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
}

function getDuration(
  appointment: CalendarAppointment
) {
  return (
    getMinutes(appointment.end) -
    getMinutes(appointment.start)
  );
}

function getAppointmentStyle(
  appointment: CalendarAppointment
) {
  const startMinutes = getMinutes(
    appointment.start
  );

  const duration = getDuration(appointment);

  const top =
    ((startMinutes -
      CALENDAR_START_MINUTES) /
      60) *
    HOUR_HEIGHT;

  const height =
    (duration / 60) * HOUR_HEIGHT;

  return {
    top: `${Math.max(top + 4, 4)}px`,
    height: `${Math.max(height - 8, 36)}px`,
  };
}

function getTodayDate() {
  return new Date().toLocaleDateString("en-GB");
}

function parseDate(date: string) {
  const [day, month, year] = date
    .split("/")
    .map(Number);

  return new Date(
    year,
    month - 1,
    day
  );
}

function formatHeaderDate(date: string) {
  const parsed = parseDate(date);

  return parsed.toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }
  );
}

function addDays(
  date: string,
  amount: number
) {
  const parsed = parseDate(date);

  parsed.setDate(
    parsed.getDate() + amount
  );

  return parsed.toLocaleDateString(
    "en-GB"
  );
}

function AppointmentCard({
  appointment,
  onClick,
}: {
  appointment: CalendarAppointment;
  onClick: () => void;
}) {
  const status =
    statusStyles[appointment.status];

  const duration =
    getDuration(appointment);

  const isCompact =
    duration <= 30;

  const isMedium =
    duration <= 45;

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group absolute left-3 right-3 overflow-hidden",
        "rounded-xl border border-border border-l-4",
        status.border,
        status.background,
        "text-left shadow-sm",
        "transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-md",
        "focus:outline-none focus:ring-2 focus:ring-primary/30",
      ].join(" ")}
      style={getAppointmentStyle(
        appointment
      )}
    >
      {isCompact && (
        <div className="flex h-full min-w-0 items-center gap-2 px-3">
          <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
            {appointment.start}
          </span>

          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className="shrink-0 truncate text-xs font-semibold text-foreground">
              {appointment.patient}
            </span>

            <span className="shrink-0 text-[10px] text-muted-foreground">
              ·
            </span>

            <span className="min-w-0 truncate text-[10px] text-muted-foreground">
              {appointment.treatment}
            </span>
          </div>

          <MoreVertical className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </div>
      )}

      {isMedium && !isCompact && (
        <div className="flex h-full min-w-0 flex-col justify-center px-3 py-1.5">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-medium leading-3 text-muted-foreground">
                {appointment.start} -{" "}
                {appointment.end}
              </div>

              <div className="truncate text-sm font-semibold leading-5 text-foreground">
                {appointment.patient}
              </div>

              <div className="truncate text-[10px] leading-3.5 text-muted-foreground">
                {appointment.treatment}
              </div>
            </div>

            <MoreVertical className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          </div>
        </div>
      )}

      {!isMedium && (
        <div className="flex h-full min-w-0 flex-col justify-between p-3">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-muted-foreground">
                {appointment.start} -{" "}
                {appointment.end}
              </div>

              <div className="mt-0.5 truncate text-sm font-semibold text-foreground">
                {appointment.patient}
              </div>

              <div className="truncate text-[11px] text-muted-foreground">
                {appointment.treatment}
              </div>
            </div>

            <MoreVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[10px] text-muted-foreground">
              {appointment.doctor}
            </span>

            <span
              className={`shrink-0 rounded-full bg-background/80 px-2 py-0.5 text-[10px] font-semibold ${status.text}`}
            >
              {status.label}
            </span>
          </div>
        </div>
      )}
    </button>
  );
}

export default function AppointmentCalendar({
  appointments,
  loading = false,
  onComplete,
  onCancel,
  onDelete,
  onEdit,
}: AppointmentCalendarProps) {
  const [selectedDate, setSelectedDate] =
    useState(getTodayDate());

  const [
    selectedAppointment,
    setSelectedAppointment,
  ] = useState<AppointmentDetails | null>(
    null
  );

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [
    deleteDialogOpen,
    setDeleteDialogOpen,
  ] = useState(false);

  const [
    cancelDialogOpen,
    setCancelDialogOpen,
  ] = useState(false);

  const dayAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) =>
        appointment.date === selectedDate
    );
  }, [appointments, selectedDate]);

  const currentTime =
    new Date().toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }
    );

  const currentMinutes =
    getMinutes(currentTime);

  const currentTimePosition =
    ((currentMinutes -
      CALENDAR_START_MINUTES) /
      60) *
      HOUR_HEIGHT +
    4;

  const isToday =
    selectedDate === getTodayDate();

  /* -----------------------------
     DATE CONTROLS
  ----------------------------- */

  const handlePreviousDay = () => {
    setSelectedDate(
      addDays(selectedDate, -1)
    );
  };

  const handleNextDay = () => {
    setSelectedDate(
      addDays(selectedDate, 1)
    );
  };

  const handleToday = () => {
    setSelectedDate(
      getTodayDate()
    );
  };

  /* -----------------------------
     APPOINTMENT ACTIONS
  ----------------------------- */

  const handleAppointmentClick = (
    appointment: CalendarAppointment
  ) => {
    setSelectedAppointment(
      appointment
    );

    setDrawerOpen(true);
  };

  const handleCancelClick = (
    appointment: AppointmentDetails
  ) => {
    setSelectedAppointment(
      appointment
    );

    setDrawerOpen(false);

    setTimeout(() => {
      setCancelDialogOpen(true);
    }, 150);
  };

  const handleDeleteClick = (
    appointment: AppointmentDetails
  ) => {
    setSelectedAppointment(
      appointment
    );

    setDrawerOpen(false);

    setTimeout(() => {
      setDeleteDialogOpen(true);
    }, 150);
  };

  const handleCompleteClick = (
    appointment: AppointmentDetails
  ) => {
    onComplete?.(
      appointment as CalendarAppointment
    );

    setDrawerOpen(false);
    setSelectedAppointment(null);
  };

  const handleEditClick = (
    appointment: AppointmentDetails
  ) => {
    onEdit?.(
      appointment as CalendarAppointment
    );
  };

  const handleDeleteSuccess = () => {
    if (selectedAppointment) {
      onDelete?.(
        selectedAppointment as CalendarAppointment
      );
    }

    setDeleteDialogOpen(false);
    setSelectedAppointment(null);
    setDrawerOpen(false);
  };

  const handleCancelSuccess = () => {
    if (selectedAppointment) {
      onCancel?.(
        selectedAppointment as CalendarAppointment
      );
    }

    setCancelDialogOpen(false);
    setSelectedAppointment(null);
  };

  return (
    <>
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4">
          {/* LEFT */}

          <div className="flex min-w-0 items-center">
            <button
              type="button"
              aria-label="Previous day"
              onClick={handlePreviousDay}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label="Next day"
              onClick={handleNextDay}
              className="ml-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleToday}
              disabled={isToday}
              className="ml-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:text-primary disabled:cursor-default disabled:opacity-50"
            >
              Today
            </button>

            <div className="ml-4 flex min-w-0 items-center gap-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                <CalendarDays className="h-4 w-4 text-blue-600" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {formatHeaderDate(
                    selectedDate
                  )}
                </p>

                <p className="text-[11px] text-slate-500">
                  {dayAppointments.length}{" "}
                  appointment
                  {dayAppointments.length !==
                    1
                    ? "s"
                    : ""}
                </p>
              </div>
            </div>
          </div>

          {/* VIEW SWITCHER */}

          <div className="inline-flex shrink-0 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm"
            >
              Day
            </button>

            <button
              type="button"
              disabled
              className="px-3 py-1.5 text-xs font-medium text-slate-400"
            >
              Week
            </button>

            <button
              type="button"
              disabled
              className="px-3 py-1.5 text-xs font-medium text-slate-400"
            >
              Month
            </button>
          </div>
        </div>

        {/* CALENDAR */}

        <div className="relative overflow-x-hidden">
          <div className="w-full">
            <div className="grid w-full grid-cols-[64px_minmax(0,1fr)]">
              {/* TIME COLUMN */}

              <div className="border-r border-slate-100 bg-white">
                {timeSlots.map((time) => (
                  <div
                    key={time}
                    className="relative h-20 border-b border-slate-100 bg-white px-2 pt-2 text-right text-[11px] font-medium text-slate-400"
                  >
                    {time}
                  </div>
                ))}
              </div>

              {/* SCHEDULE */}

              <div className="relative min-w-0">
                {/* GRID */}

                {timeSlots.map((time) => (
                  <div
                    key={time}
                    className="h-20 border-b border-slate-100"
                  />
                ))}

                {/* CURRENT TIME */}

                {isToday &&
                  currentMinutes >=
                    CALENDAR_START_MINUTES &&
                  currentMinutes <=
                    CALENDAR_END_MINUTES && (
                    <div
                      className="pointer-events-none absolute left-0 right-0 z-30 flex items-center"
                      style={{
                        top: `${currentTimePosition}px`,
                      }}
                    >
                      <div className="-ml-1 h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />

                      <div className="h-px flex-1 bg-red-500/70" />

                      <span className="absolute -left-[70px] rounded-md bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {currentTime}
                      </span>
                    </div>
                  )}

                {/* LOADING */}

                {loading && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
                    <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-500 shadow-sm">
                      Loading appointments...
                    </div>
                  </div>
                )}

                {/* EMPTY */}

                {!loading &&
                  dayAppointments.length ===
                    0 && (
                    <div className="absolute inset-x-3 top-20 flex h-20 items-center justify-center rounded-xl border border-dashed border-primary/30 bg-primary/[0.02]">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Plus className="h-3.5 w-3.5" />
                        No appointments for this
                        day
                      </span>
                    </div>
                  )}

                {/* APPOINTMENTS */}

                {!loading &&
                  dayAppointments.map(
                    (appointment) => (
                      <AppointmentCard
                        key={appointment.id}
                        appointment={
                          appointment
                        }
                        onClick={() =>
                          handleAppointmentClick(
                            appointment
                          )
                        }
                      />
                    )
                  )}
              </div>
            </div>
          </div>
        </div>

        {/* DRAWER */}

        <AppointmentDetailsDrawer
          appointment={
            selectedAppointment
          }
          open={drawerOpen}
          onOpenChange={
            setDrawerOpen
          }
          onEdit={handleEditClick}
          onComplete={
            handleCompleteClick
          }
          onCancel={
            handleCancelClick
          }
          onDelete={
            handleDeleteClick
          }
        />
      </div>

      {/* DELETE */}

      <DeleteAppointmentDialog
        open={deleteDialogOpen}
        appointment={
          selectedAppointment
        }
        onClose={() =>
          setDeleteDialogOpen(false)
        }
        onSuccess={
          handleDeleteSuccess
        }
      />

      {/* CANCEL */}

      <CancelAppointmentDialog
        open={cancelDialogOpen}
        appointment={
          selectedAppointment
        }
        onClose={() =>
          setCancelDialogOpen(false)
        }
        onSuccess={
          handleCancelSuccess
        }
      />
    </>
  );
}