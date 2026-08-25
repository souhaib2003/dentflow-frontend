
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  UserRound,
  FileText,
  AlignLeft,
  CircleDot,
  Flag,
  CalendarDays,
  CalendarClock,
  AlertCircle,
  Loader2,
  ChevronDown,
  Sparkles,
} from "lucide-react";

import api from "@/lib/api";

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
}

interface TreatmentPlanFormProps {
  patients: Patient[];
  plan?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function TreatmentPlanForm({
  patients,
  plan,
  onSuccess,
  onCancel,
}: TreatmentPlanFormProps) {
  const [patientId, setPatientId] = useState<string>(
    plan?.patient_id ? String(plan.patient_id) : "",
  );

  const [title, setTitle] = useState(plan?.title ?? "");
  const [description, setDescription] = useState(
    plan?.description ?? "",
  );

  const [status, setStatus] = useState(
    plan?.status ?? "planned",
  );

  const [priority, setPriority] = useState(
    plan?.priority ?? "medium",
  );

  const [startDate, setStartDate] = useState(
    plan?.start_date ?? "",
  );

  const [expectedEndDate, setExpectedEndDate] = useState(
    plan?.expected_end_date ?? "",
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setPatientId("");
    setTitle("");
    setDescription("");
    setStatus("planned");
    setPriority("medium");
    setStartDate("");
    setExpectedEndDate("");
    setError("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!patientId) {
      setError("Please select a patient.");
      return;
    }

    if (!title.trim()) {
      setError("Treatment plan title is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        patient_id: Number(patientId),
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        start_date: startDate || null,
        expected_end_date: expectedEndDate || null,
      };

      if (plan?.id) {
        await api.put(
          `/treatment-plans/${plan.id}`,
          payload,
        );
      } else {
        await api.post("/treatment-plans", payload);
      }

      resetForm();
      onSuccess?.();
    } catch (error: any) {
      console.error("Failed to save treatment plan:", error);

      const responseData = error?.response?.data;

      if (responseData?.errors) {
        const firstError = Object.values(responseData.errors)
          .flat()
          .find(
            (message): message is string =>
              typeof message === "string",
          );

        if (firstError) {
          setError(firstError);
          return;
        }
      }

      setError(
        responseData?.message ||
          "Failed to save treatment plan. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `
    h-11
    w-full
    rounded-xl
    border
    border-border
    bg-background
    text-sm
    text-foreground
    outline-none
    transition-all
    duration-200
    placeholder:text-muted-foreground/60
    hover:border-primary/30
    focus:border-primary
    focus:ring-4
    focus:ring-primary/10
    disabled:cursor-not-allowed
    disabled:opacity-60
  `;

  const iconClass = `
    pointer-events-none
    absolute
    left-3.5
    top-1/2
    h-4
    w-4
    -translate-y-1/2
    text-muted-foreground
  `;

  return (
    <form
      id="treatment-plan-form"
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {/* ERROR */}

      {error && (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-red-200
            bg-red-50
            px-4
            py-3
            text-sm
            text-red-700
            dark:border-red-900/40
            dark:bg-red-950/20
            dark:text-red-400
          "
        >
          <div
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-red-100
              dark:bg-red-900/30
            "
          >
            <AlertCircle className="h-4 w-4" />
          </div>

          <div className="min-w-0 pt-0.5">
            <p className="font-semibold">
              Unable to save treatment plan
            </p>

            <p className="mt-0.5 text-xs opacity-80">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* =====================================================
          PATIENT + PLAN
      ====================================================== */}

      <div className="grid gap-4 sm:grid-cols-2">
        {/* PATIENT */}

        <section
          className="
            overflow-hidden
            rounded-2xl
            border
            border-border
            bg-card
            shadow-sm
          "
        >
          <CompactSectionHeader
            icon={UserRound}
            title="Patient"
          />

          <div className="p-4">
            <FieldLabel
              htmlFor="treatment-plan-patient"
              label="Select Patient"
              required
            />

            <div className="relative">
              <UserRound className={iconClass} />

              <select
                id="treatment-plan-patient"
                value={patientId}
                onChange={(event) => {
                  setPatientId(event.target.value);

                  if (error) {
                    setError("");
                  }
                }}
                disabled={loading}
                className={`${inputClass} appearance-none pl-10 pr-10`}
              >
                <option value="">
                  Select a patient
                </option>

                {patients.map((patient) => (
                  <option
                    key={patient.id}
                    value={patient.id}
                  >
                    {patient.first_name} {patient.last_name}
                  </option>
                ))}
              </select>

              <ChevronDown
                className="
                  pointer-events-none
                  absolute
                  right-3.5
                  top-1/2
                  h-4
                  w-4
                  -translate-y-1/2
                  text-muted-foreground
                "
              />
            </div>
          </div>
        </section>

        {/* PLAN TITLE */}

        <section
          className="
            overflow-hidden
            rounded-2xl
            border
            border-border
            bg-card
            shadow-sm
          "
        >
          <CompactSectionHeader
            icon={FileText}
            title="Treatment Plan"
          />

          <div className="p-4">
            <FieldLabel
              htmlFor="treatment-plan-title"
              label="Plan Title"
              required
            />

            <div className="relative">
              <FileText className={iconClass} />

              <input
                id="treatment-plan-title"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);

                  if (error) {
                    setError("");
                  }
                }}
                placeholder="e.g. Full Dental Restoration"
                disabled={loading}
                autoFocus
                className={`${inputClass} pl-10 pr-4`}
              />
            </div>
          </div>
        </section>
      </div>

      {/* =====================================================
          DESCRIPTION
      ====================================================== */}

      <section
        className="
          overflow-hidden
          rounded-2xl
          border
          border-border
          bg-card
          shadow-sm
        "
      >
        <CompactSectionHeader
          icon={AlignLeft}
          title="Clinical Description"
          description="Add notes or additional information about the plan."
        />

        <div className="p-4">
          <div className="relative">
            <AlignLeft
              className="
                pointer-events-none
                absolute
                left-3.5
                top-3.5
                h-4
                w-4
                text-muted-foreground
              "
            />

            <textarea
              id="treatment-plan-description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Describe the treatment plan, clinical notes or additional details..."
              rows={3}
              disabled={loading}
              className="
                min-h-[88px]
                w-full
                resize-none
                rounded-xl
                border
                border-border
                bg-background
                px-10
                py-3
                text-sm
                text-foreground
                outline-none
                transition-all
                duration-200
                placeholder:text-muted-foreground/60
                hover:border-primary/30
                focus:border-primary
                focus:ring-4
                focus:ring-primary/10
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          STATUS + PRIORITY + DATES
      ====================================================== */}

      <section
        className="
          overflow-hidden
          rounded-2xl
          border
          border-border
          bg-card
          shadow-sm
        "
      >
        <CompactSectionHeader
          icon={CalendarDays}
          title="Plan Settings"
          description="Manage status, priority and treatment timeline."
        />

        <div className="space-y-4 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* STATUS */}

            <div>
              <FieldLabel
                htmlFor="treatment-plan-status"
                label="Status"
              />

              <div className="relative">
                <CircleDot
                  className={`
                    pointer-events-none
                    absolute
                    left-3.5
                    top-1/2
                    h-4
                    w-4
                    -translate-y-1/2
                    ${
                      status === "completed"
                        ? "text-emerald-500"
                        : status === "cancelled"
                          ? "text-red-500"
                          : "text-primary"
                    }
                  `}
                />

                <select
                  id="treatment-plan-status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value)
                  }
                  disabled={loading}
                  className={`${inputClass} appearance-none pl-10 pr-10`}
                >
                  <option value="planned">
                    Planned
                  </option>

                  <option value="active">
                    Active
                  </option>

                  <option value="completed">
                    Completed
                  </option>

                  <option value="cancelled">
                    Cancelled
                  </option>
                </select>

                <ChevronDown
                  className="
                    pointer-events-none
                    absolute
                    right-3.5
                    top-1/2
                    h-4
                    w-4
                    -translate-y-1/2
                    text-muted-foreground
                  "
                />
              </div>
            </div>

            {/* PRIORITY */}

            <div>
              <FieldLabel
                htmlFor="treatment-plan-priority"
                label="Priority"
              />

              <div className="relative">
                <Flag
                  className={`
                    pointer-events-none
                    absolute
                    left-3.5
                    top-1/2
                    h-4
                    w-4
                    -translate-y-1/2
                    ${
                      priority === "high"
                        ? "text-red-500"
                        : priority === "low"
                          ? "text-emerald-500"
                          : "text-primary"
                    }
                  `}
                />

                <select
                  id="treatment-plan-priority"
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value)
                  }
                  disabled={loading}
                  className={`${inputClass} appearance-none pl-10 pr-10`}
                >
                  <option value="low">
                    Low
                  </option>

                  <option value="medium">
                    Medium
                  </option>

                  <option value="high">
                    High
                  </option>
                </select>

                <ChevronDown
                  className="
                    pointer-events-none
                    absolute
                    right-3.5
                    top-1/2
                    h-4
                    w-4
                    -translate-y-1/2
                    text-muted-foreground
                  "
                />
              </div>
            </div>
          </div>

          {/* TIMELINE */}

          <div
            className="
              rounded-xl
              border
              border-border
              bg-muted/20
              p-3
            "
          >
            <div className="mb-3 flex items-center gap-2">
              <div
                className="
                  flex
                  h-7
                  w-7
                  items-center
                  justify-center
                  rounded-lg
                  bg-primary/10
                  text-primary
                "
              >
                <CalendarDays className="h-3.5 w-3.5" />
              </div>

              <div>
                <p className="text-xs font-semibold">
                  Treatment Timeline
                </p>

                <p className="text-[10px] text-muted-foreground">
                  Define the expected treatment period.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {/* START */}

              <div>
                <FieldLabel
                  htmlFor="treatment-plan-start-date"
                  label="Start Date"
                />

                <div className="relative">
                  <CalendarDays className={iconClass} />

                  <input
                    id="treatment-plan-start-date"
                    type="date"
                    value={startDate}
                    onChange={(event) =>
                      setStartDate(event.target.value)
                    }
                    disabled={loading}
                    className={`${inputClass} pl-10 pr-3`}
                  />
                </div>
              </div>

              {/* END */}

              <div>
                <FieldLabel
                  htmlFor="treatment-plan-end-date"
                  label="Expected End Date"
                />

                <div className="relative">
                  <CalendarClock className={iconClass} />

                  <input
                    id="treatment-plan-end-date"
                    type="date"
                    value={expectedEndDate}
                    onChange={(event) =>
                      setExpectedEndDate(event.target.value)
                    }
                    disabled={loading}
                    className={`${inputClass} pl-10 pr-3`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          LOADING
      ====================================================== */}

      {loading && (
        <div
          className="
            flex
            items-center
            justify-center
            gap-2
            rounded-xl
            border
            border-primary/10
            bg-primary/5
            px-4
            py-2.5
            text-xs
            font-medium
            text-primary
          "
        >
          <Loader2 className="h-4 w-4 animate-spin" />

          <span>
            {plan?.id
              ? "Updating treatment plan..."
              : "Creating treatment plan..."}
          </span>
        </div>
      )}

      {/* OPTIONAL CANCEL */}

      {onCancel && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="
              rounded-xl
              px-3
              py-2
              text-xs
              font-medium
              text-muted-foreground
              transition-all
              hover:bg-muted
              hover:text-foreground
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}

/* ================================================================
   COMPACT SECTION HEADER
================================================================ */

function CompactSectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div
      className="
        flex
        items-center
        gap-3
        border-b
        border-border
        bg-muted/20
        px-4
        py-3
      "
    >
      <div
        className="
          relative
          flex
          h-9
          w-9
          shrink-0
          items-center
          justify-center
          overflow-hidden
          rounded-xl
          bg-primary/10
          text-primary
          ring-1
          ring-primary/10
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            inset-0
            bg-gradient-to-br
            from-primary/15
            via-transparent
            to-primary/5
          "
        />

        <Icon
          className="relative h-4 w-4"
          strokeWidth={2}
        />
      </div>

      <div className="min-w-0">
        <h3
          className="
            text-sm
            font-semibold
            tracking-tight
            text-foreground
          "
        >
          {title}
        </h3>

        {description && (
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      <Sparkles
        className="
          ml-auto
          h-3.5
          w-3.5
          shrink-0
          text-primary/30
        "
      />
    </div>
  );
}

/* ================================================================
   FIELD LABEL
================================================================ */

function FieldLabel({
  htmlFor,
  label,
  required = false,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="
        mb-1.5
        block
        text-xs
        font-semibold
        text-foreground
      "
    >
      {label}

      {required && (
        <span className="ml-1 text-primary">
          *
        </span>
      )}
    </label>
  );
}
