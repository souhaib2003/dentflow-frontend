
import { useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CircleDollarSign,
  ClipboardCheck,
  FileText,
  Hash,
  Loader2,
  Stethoscope,
} from "lucide-react";

import api from "@/lib/api";

interface TreatmentFormProps {
  patientId: number;
  treatmentPlanId: number;
  onSuccess?: () => void;
}

export default function TreatmentForm({
  patientId,
  treatmentPlanId,
  onSuccess,
}: TreatmentFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [toothNumber, setToothNumber] = useState("");
  const [status, setStatus] = useState("planned");
  const [cost, setCost] = useState("");
  const [performedAt, setPerformedAt] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setToothNumber("");
    setStatus("planned");
    setCost("");
    setPerformedAt("");
    setError("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!patientId) {
      setError("Patient is required.");
      return;
    }

    if (!treatmentPlanId) {
      setError("Treatment plan is required.");
      return;
    }

    if (!title.trim()) {
      setError("Procedure title is required.");
      return;
    }

    if (
      cost !== "" &&
      (!Number.isFinite(Number(cost)) || Number(cost) < 0)
    ) {
      setError("Please enter a valid procedure cost.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post("/treatments", {
        patient_id: patientId,
        treatment_plan_id: treatmentPlanId,
        title: title.trim(),
        description: description.trim() || null,
        tooth_number: toothNumber.trim() || null,
        status,
        cost: cost !== "" ? Number(cost) : null,
        performed_at: performedAt || null,
      });

      resetForm();
      onSuccess?.();
    } catch (error: any) {
      console.error("Failed to create treatment:", error);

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
          "Failed to create procedure. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `
    h-10.5
    w-full
    rounded-xl
    border
    border-border
    bg-background
    px-3.5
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
      id="treatment-form"
      onSubmit={handleSubmit}
      className="space-y-6"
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
            <p className="text-sm font-semibold">
              Unable to save procedure
            </p>

            <p className="mt-0.5 text-xs leading-5 opacity-90">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* PROCEDURE INFORMATION */}

      <section
        className="
          rounded-2xl
          border
          border-border
          bg-card/40
          p-4
          sm:p-5
        "
      >
        <SectionHeader
          icon={<Stethoscope className="h-4 w-4" />}
          title="Procedure Information"
          description="Define the main details of the dental procedure."
        />

        <div className="mt-5 space-y-4">
          <FieldLabel
            htmlFor="treatment-title"
            label="Procedure Title"
            required
          />

          <div className="relative">
            <Stethoscope className={iconClass} />

            <input
              id="treatment-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);

                if (error) {
                  setError("");
                }
              }}
              placeholder="e.g. Root Canal Treatment"
              disabled={loading}
              autoFocus
              className={`${inputClass} pl-10`}
            />
          </div>

          <div className="pt-1">
            <FieldLabel
              htmlFor="treatment-description"
              label="Description"
            />

            <div className="relative mt-2">
              <FileText
                className="
                  pointer-events-none
                  absolute
                  left-3.5
                  top-3
                  h-4
                  w-4
                  text-muted-foreground
                "
              />

              <textarea
                id="treatment-description"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Clinical notes or additional details..."
                rows={3}
                disabled={loading}
                className="
                  min-h-[84px]
                  w-full
                  resize-none
                  rounded-xl
                  border
                  border-border
                  bg-background
                  px-3.5
                  py-2.5
                  pl-10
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
        </div>
      </section>

      {/* CLINICAL & FINANCIAL */}

      <section
        className="
          rounded-2xl
          border
          border-border
          bg-card/40
          p-4
          sm:p-5
        "
      >
        <SectionHeader
          icon={<ClipboardCheck className="h-4 w-4" />}
          title="Clinical & Financial"
          description="Add tooth information and procedure cost."
        />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel
              htmlFor="tooth-number"
              label="Tooth Number"
            />

            <div className="relative mt-2">
              <Hash className={iconClass} />

              <input
                id="tooth-number"
                type="text"
                value={toothNumber}
                onChange={(event) =>
                  setToothNumber(event.target.value)
                }
                placeholder="e.g. 36"
                disabled={loading}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          <div>
            <FieldLabel
              htmlFor="treatment-cost"
              label="Procedure Cost"
            />

            <div className="relative mt-2">
              <CircleDollarSign className={iconClass} />

              <input
                id="treatment-cost"
                type="number"
                min="0"
                step="0.01"
                value={cost}
                onChange={(event) =>
                  setCost(event.target.value)
                }
                placeholder="0.00"
                disabled={loading}
                className={`${inputClass} pl-10 pr-14`}
              />

              <span
                className="
                  pointer-events-none
                  absolute
                  right-2.5
                  top-1/2
                  -translate-y-1/2
                  rounded-lg
                  bg-muted
                  px-2
                  py-1
                  text-[10px]
                  font-bold
                  tracking-wide
                  text-muted-foreground
                "
              >
                MAD
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* STATUS & SCHEDULE */}

      <section
        className="
          rounded-2xl
          border
          border-border
          bg-card/40
          p-4
          sm:p-5
        "
      >
        <SectionHeader
          icon={<CalendarDays className="h-4 w-4" />}
          title="Status & Schedule"
          description="Track the procedure state and completion date."
        />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel
              htmlFor="treatment-status"
              label="Status"
            />

            <div className="relative mt-2">
              <ClipboardCheck className={iconClass} />

              <select
                id="treatment-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value)
                }
                disabled={loading}
                className={`${inputClass} appearance-none pl-10 pr-10`}
              >
                <option value="planned">Planned</option>
                <option value="in_progress">
                  In Progress
                </option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <span
                className="
                  pointer-events-none
                  absolute
                  right-3.5
                  top-1/2
                  -translate-y-1/2
                  text-[10px]
                  text-muted-foreground
                "
              >
                ▼
              </span>
            </div>
          </div>

          <div>
            <FieldLabel
              htmlFor="performed-at"
              label="Performed Date"
            />

            <div className="relative mt-2">
              <CalendarDays className={iconClass} />

              <input
                id="performed-at"
                type="date"
                value={performedAt}
                onChange={(event) =>
                  setPerformedAt(event.target.value)
                }
                disabled={loading}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* LOADING */}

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

          <span>Adding procedure...</span>
        </div>
      )}
    </form>
  );
}

/* ============================================================
   SECTION HEADER
============================================================ */

function SectionHeader({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="
          flex
          h-9
          w-9
          shrink-0
          items-center
          justify-center
          rounded-xl
          bg-primary/10
          text-primary
          ring-1
          ring-primary/10
        "
      >
        {icon}
      </div>

      <div className="min-w-0">
        <h3 className="text-sm font-semibold tracking-tight">
          {title}
        </h3>

        <p className="mt-0.5 text-xs leading-4 text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   FIELD LABEL
============================================================ */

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
      className="block text-xs font-semibold text-foreground"
    >
      {label}

      {required && (
        <span className="ml-1 text-primary">*</span>
      )}
    </label>
  );
}
