import {
  Phone,
  CalendarDays,
  Eye,
  Pencil,
  CalendarPlus,
  Trash2,
} from "lucide-react";

interface PatientTableRowProps {
  patient: any;
  onView: (patient: any) => void;
  onEdit: (patient: any) => void;
  onDelete: (patient: any) => void;
}

export default function PatientTableRow({
  patient,
  onView,
  onEdit,
  onDelete,
}: PatientTableRowProps) {
  function formatDate(date?: string) {
    if (!date) return "--";

    return new Date(date).toLocaleDateString([], {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function getStatus() {
    if (patient.status === "inactive") return "Inactive";
    if (patient.appointments_count > 0) return "Active";
    return "New";
  }

  function getStatusClass(status: string) {
    switch (status) {
      case "Active":
        return "bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/15";

      case "Inactive":
        return "bg-red-500/10 text-red-600 ring-1 ring-red-500/15";

      case "New":
        return "bg-primary/10 text-primary ring-1 ring-primary/15";

      default:
        return "bg-muted text-muted-foreground ring-1 ring-border";
    }
  }

  const status = getStatus();

  return (
    <div
      className="
        group
        grid
        grid-cols-[2.5fr_1.4fr_1.4fr_1fr_1fr_150px]
        items-center
        border-b
        border-border/60
        px-6
        py-4
        transition-colors
        duration-200
        last:border-b-0
        hover:bg-muted/30
      "
    >
      {/* PATIENT */}
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-primary/10
            text-xs
            font-bold
            text-primary
            ring-1
            ring-primary/10
            transition-transform
            duration-200
            group-hover:scale-105
          "
        >
          {patient.first_name?.charAt(0)}
          {patient.last_name?.charAt(0)}
        </div>

        <div className="min-w-0">
          <p
            className="
              truncate
              text-sm
              font-semibold
              text-foreground
            "
          >
            {patient.first_name} {patient.last_name}
          </p>

          <p className="mt-0.5 text-[11px] text-muted-foreground">
            #{patient.patient_number ?? patient.id}
          </p>
        </div>
      </div>

      {/* PHONE */}
      <div className="flex min-w-0 items-center gap-2">
        <div
          className="
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-muted/60
            text-muted-foreground
          "
        >
          <Phone
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </div>

        <span className="truncate text-sm text-muted-foreground">
          {patient.phone ?? "--"}
        </span>
      </div>

      {/* LAST VISIT */}
      <div className="flex min-w-0 items-center gap-2">
        <div
          className="
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-muted/60
            text-muted-foreground
          "
        >
          <CalendarDays
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </div>

        <span className="truncate text-sm text-muted-foreground">
          {formatDate(patient.last_visit)}
        </span>
      </div>

      {/* STATUS */}
      <div>
        <span
          className={`
            inline-flex
            items-center
            rounded-lg
            px-2.5
            py-1
            text-[11px]
            font-semibold
            ${getStatusClass(status)}
          `}
        >
          <span
            className="
              mr-1.5
              h-1.5
              w-1.5
              rounded-full
              bg-current
            "
          />

          {status}
        </span>
      </div>

      {/* BALANCE */}
      <div>
        <p
          className={`
            text-sm
            font-semibold
            ${
              Number(patient.balance ?? 0) > 0
                ? "text-amber-600"
                : "text-foreground"
            }
          `}
        >
          {Number(patient.balance ?? 0).toLocaleString()} MAD
        </p>

        {Number(patient.balance ?? 0) > 0 && (
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            Outstanding
          </p>
        )}
      </div>

      {/* ACTIONS */}
      <div
        className="
          flex
          items-center
          justify-end
          gap-1
          opacity-60
          transition-opacity
          duration-200
          group-hover:opacity-100
        "
      >
        {/* VIEW */}
        <button
          type="button"
          onClick={() => onView(patient)}
          title="View patient"
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-lg
            text-muted-foreground
            transition-colors
            hover:bg-primary/10
            hover:text-primary
          "
        >
          <Eye
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </button>

        {/* EDIT */}
        <button
          type="button"
          onClick={() => onEdit(patient)}
          title="Edit patient"
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-lg
            text-muted-foreground
            transition-colors
            hover:bg-amber-500/10
            hover:text-amber-600
          "
        >
          <Pencil
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </button>

        {/* APPOINTMENT */}
        <button
          type="button"
          title="Schedule appointment"
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-lg
            text-muted-foreground
            transition-colors
            hover:bg-emerald-500/10
            hover:text-emerald-600
          "
        >
          <CalendarPlus
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </button>

        {/* DELETE */}
        <button
          type="button"
          onClick={() => onDelete(patient)}
          title="Delete patient"
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-lg
            text-muted-foreground
            transition-colors
            hover:bg-red-500/10
            hover:text-red-600
          "
        >
          <Trash2
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </button>
      </div>
    </div>
  );
}