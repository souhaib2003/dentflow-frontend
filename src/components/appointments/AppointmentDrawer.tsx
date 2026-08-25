import {
  CalendarDays,
  Clock3,
  Phone,
  Stethoscope,
  UserRound,
  Pencil,
  CheckCircle2,
  Ban,
  Trash2,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

type AppointmentStatus =
  | "confirmed"
  | "waiting"
  | "in_progress"
  | "cancelled"
  | "completed";

export type AppointmentDetails = {
  id: number;

  start: string;
  end: string;
  date: string;

  patient: string;
  treatment: string;
  doctor: string;

  status: AppointmentStatus;

  phone?: string;
  notes?: string;
};

type AppointmentDetailsDrawerProps = {
  appointment: AppointmentDetails | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;

  onEdit?: (appointment: AppointmentDetails) => void;
  onComplete?: (appointment: AppointmentDetails) => void;
  onCancel?: (appointment: AppointmentDetails) => void;
  onDelete?: (appointment: AppointmentDetails) => void;
};

const statusStyles: Record<
  AppointmentStatus,
  {
    label: string;
    className: string;
    dot: string;
  }
> = {
  confirmed: {
    label: "Confirmed",
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
  },

  waiting: {
    label: "Waiting",
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
  },

  in_progress: {
    label: "In Progress",
    className:
      "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    dot: "bg-violet-500",
  },

  cancelled: {
    label: "Cancelled",
    className: "bg-red-500/10 text-red-600 dark:text-red-400",
    dot: "bg-red-500",
  },

  completed: {
    label: "Completed",
    className:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
};

export function AppointmentDetailsDrawer({
  appointment,
  open,
  onOpenChange,
  onEdit,
  onComplete,
  onCancel,
  onDelete,
}: AppointmentDetailsDrawerProps) {
  if (!appointment) {
    return null;
  }

  const status = statusStyles[appointment.status];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 border-l border-border bg-card p-0 sm:max-w-md"
      >
        {/* =====================================================
            HEADER
        ====================================================== */}
        <SheetHeader className="border-b border-border bg-card px-6 pb-5 pt-6 pr-14">
  <div className="flex items-start gap-3">
    {/* Patient avatar */}
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
      <UserRound className="h-5 w-5" />
    </div>

    {/* Patient information */}
    <div className="min-w-0 flex-1">
      <div className="flex min-w-0 items-center gap-2">
        <SheetTitle className="truncate text-lg font-semibold tracking-tight">
          {appointment.patient}
        </SheetTitle>

        {/* Status */}
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${status.className}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
          />

          {status.label}
        </span>
      </div>

      <SheetDescription className="mt-1 truncate text-sm">
        {appointment.treatment}
      </SheetDescription>
    </div>
  </div>
</SheetHeader>
        {/* =====================================================
            CONTENT
        ====================================================== */}
        <div className="flex-1 overflow-y-auto">
          <div className="space-y-7 p-6">
            {/* =================================================
                APPOINTMENT
            ================================================== */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Appointment
                </h3>
              </div>

              <div className="overflow-hidden rounded-xl border border-border bg-muted/20">
                {/* DATE */}
                <div className="flex items-center gap-4 border-b border-border/70 px-4 py-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background shadow-sm ring-1 ring-border/50">
                    <CalendarDays className="h-4 w-4 text-primary" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Date
                    </p>

                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      {appointment.date}
                    </p>
                  </div>
                </div>

                {/* TIME */}
                <div className="flex items-center gap-4 border-b border-border/70 px-4 py-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background shadow-sm ring-1 ring-border/50">
                    <Clock3 className="h-4 w-4 text-primary" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Time
                    </p>

                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      {appointment.start} – {appointment.end}
                    </p>
                  </div>
                </div>

                {/* DOCTOR */}
                <div className="flex items-center gap-4 px-4 py-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background shadow-sm ring-1 ring-border/50">
                    <Stethoscope className="h-4 w-4 text-primary" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Doctor
                    </p>

                    <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                      {appointment.doctor}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* =================================================
                PATIENT
            ================================================== */}
            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Patient
              </h3>

              <div className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/20">
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/10">
                    <UserRound className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {appointment.patient}
                    </p>

                    {appointment.phone ? (
                      <a
                        href={`tel:${appointment.phone}`}
                        className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
                      >
                        <Phone className="h-3.5 w-3.5" />

                        {appointment.phone}
                      </a>
                    ) : (
                      <p className="mt-1 text-xs text-muted-foreground">
                        No phone number
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* =================================================
                TREATMENT
            ================================================== */}
            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Treatment
              </h3>

              <div className="rounded-xl border border-border bg-muted/20 p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Stethoscope className="h-4 w-4 text-primary" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {appointment.treatment}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Scheduled treatment
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* =================================================
                NOTES
            ================================================== */}
            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Notes
              </h3>

              <div className="min-h-[90px] rounded-xl border border-border bg-muted/20 p-4">
                {appointment.notes ? (
                  <p className="text-sm leading-6 text-foreground/80">
                    {appointment.notes}
                  </p>
                ) : (
                  <div className="flex min-h-[58px] items-center justify-center">
                    <p className="text-xs text-muted-foreground">
                      No notes added yet.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* =====================================================
            ACTIONS
        ====================================================== */}
        <div className="border-t border-border bg-card p-4">
          <div className="grid grid-cols-2 gap-2">
            {/* EDIT */}
            <button
              type="button"
              onClick={() => onEdit?.(appointment)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium transition-all hover:bg-muted active:scale-[0.98]"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>

            {/* COMPLETE */}
            <button
              type="button"
              onClick={() => onComplete?.(appointment)}
              disabled={appointment.status === "completed"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Complete
            </button>

            {/* CANCEL */}
            <button
              type="button"
              onClick={() => onCancel?.(appointment)}
              disabled={
                appointment.status === "cancelled" ||
                appointment.status === "completed"
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium transition-all hover:bg-muted active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Ban className="h-4 w-4" />
              Cancel
            </button>

            {/* DELETE */}
            <button
              type="button"
              onClick={() => onDelete?.(appointment)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/50 px-3 py-2.5 text-sm font-medium text-red-600 transition-all hover:bg-red-50 active:scale-[0.98] dark:border-red-900/50 dark:bg-red-950/10 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}