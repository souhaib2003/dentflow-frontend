import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import axios from "@/lib/api";
import { usePatients } from "@/hooks/usePatients";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

/* =========================================================
   HELPERS
========================================================= */

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getCurrentTime() {
  const now = new Date();

  return now.toTimeString().slice(0, 5);
}

/* =========================================================
   SCHEMA
========================================================= */

const appointmentSchema = z
  .object({
    patient_id: z
      .string()
      .min(1, "Please select a patient."),

    date: z
      .string()
      .min(1, "Date is required."),

    start_time: z
      .string()
      .min(1, "Start time is required."),

    end_time: z
      .string()
      .min(1, "End time is required."),

    status: z.enum([
      "scheduled",
      "confirmed",
      "completed",
      "cancelled",
      "no_show",
    ]),

    reason: z.string().optional(),

    notes: z.string().optional(),

    is_first_visit: z.boolean(),
  })

  /* End > Start */
  .refine(
    (data) => data.end_time > data.start_time,
    {
      message:
        "End time must be after start time.",
      path: ["end_time"],
    }
  )

  /* Today cannot be in the past */
  .refine(
    (data) => {
      const today = getToday();

      if (data.date !== today) {
        return true;
      }

      return data.start_time >= getCurrentTime();
    },
    {
      message:
        "Start time cannot be in the past.",
      path: ["start_time"],
    }
  );

type AppointmentFormValues =
  z.infer<typeof appointmentSchema>;

/* =========================================================
   TYPES
========================================================= */

interface AppointmentPatient {
  id: number;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  phone?: string | null;
  email?: string | null;
}

interface AppointmentData {
  id: number;
  patient_id: number;

  patient?: AppointmentPatient;

  starts_at: string;
  ends_at: string;

  status:
    | "scheduled"
    | "confirmed"
    | "completed"
    | "cancelled"
    | "no_show";

  reason?: string | null;
  notes?: string | null;
  is_first_visit?: boolean;
}

interface AppointmentFormProps {
  appointment?: AppointmentData | null;
  onSuccess?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function AppointmentForm({
  appointment,
  onSuccess,
}: AppointmentFormProps) {
  const isEdit = !!appointment;

  /* =======================================================
     PATIENT SEARCH
  ======================================================= */

  const [patientSearch, setPatientSearch] = useState("");
  const [debouncedPatientSearch, setDebouncedPatientSearch] =
    useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedPatientSearch(patientSearch);
    }, 350);

    return () => clearTimeout(timer);
  }, [patientSearch]);

  const {
    patients,
    loading: patientsLoading,
  } = usePatients(
    1,
    debouncedPatientSearch,
    10
  );

  /* =======================================================
     FORM
  ======================================================= */

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),

    defaultValues: {
      patient_id: "",
      date: getToday(),
      start_time: "",
      end_time: "",
      status: "scheduled",
      reason: "",
      notes: "",
      is_first_visit: true,
    },
  });

  /* =======================================================
     WATCH DATE
  ======================================================= */

  const selectedDate = watch("date");

  const isToday =
    selectedDate === getToday();

  const minimumStartTime = isToday
    ? getCurrentTime()
    : undefined;

  /* =======================================================
     EDIT MODE
  ======================================================= */

  useEffect(() => {
    if (!appointment) {
      return;
    }

    console.log(
      "FORM EDIT APPOINTMENT:",
      appointment
    );

    const startString =
      appointment.starts_at ?? "";

    const endString =
      appointment.ends_at ?? "";

    /* -----------------------------------------------
       DATE
    ----------------------------------------------- */

    const date =
      startString
        .split("T")[0]
        .split(" ")[0];

    /* -----------------------------------------------
       START TIME
    ----------------------------------------------- */

    const startTimeMatch =
      startString.match(
        /(?:T|\s)(\d{2}):(\d{2})/
      );

    const startTime =
      startTimeMatch
        ? `${startTimeMatch[1]}:${startTimeMatch[2]}`
        : "";

    /* -----------------------------------------------
       END TIME
    ----------------------------------------------- */

    const endTimeMatch =
      endString.match(
        /(?:T|\s)(\d{2}):(\d{2})/
      );

    const endTime =
      endTimeMatch
        ? `${endTimeMatch[1]}:${endTimeMatch[2]}`
        : "";

    /* -----------------------------------------------
       RESET FORM
    ----------------------------------------------- */

    reset({
      patient_id: String(
        appointment.patient_id
      ),

      date,

      start_time: startTime,

      end_time: endTime,

      status:
        appointment.status ??
        "scheduled",

      reason:
        appointment.reason ??
        "",

      notes:
        appointment.notes ??
        "",

      is_first_visit:
        Boolean(
          appointment.is_first_visit
        ),
    });

    /* -----------------------------------------------
       PATIENT SEARCH NAME
    ----------------------------------------------- */

    if (appointment.patient) {
      const patientName =
        appointment.patient.full_name ||
        `${appointment.patient.first_name ?? ""} ${
          appointment.patient.last_name ?? ""
        }`.trim() ||
        `Patient #${appointment.patient_id}`;

      setPatientSearch(patientName);
    }
  }, [appointment, reset]);

  /* =======================================================
     SUBMIT
  ======================================================= */

  const onSubmit = async (
    values: AppointmentFormValues
  ) => {
    try {
      const payload = {
        patient_id: Number(
          values.patient_id
        ),

        starts_at:
          `${values.date} ${values.start_time}:00`,

        ends_at:
          `${values.date} ${values.end_time}:00`,

        status: values.status,

        reason:
          values.reason || null,

        notes:
          values.notes || null,

        is_first_visit:
          values.is_first_visit,
      };

      console.log(
        isEdit
          ? "UPDATE APPOINTMENT:"
          : "CREATE APPOINTMENT:",
        payload
      );

      if (
        isEdit &&
        appointment
      ) {
        await axios.put(
          `/appointments/${appointment.id}`,
          payload
        );
      } else {
        await axios.post(
          "/appointments",
          payload
        );
      }

      onSuccess?.();
    } catch (error) {
      console.error(
        "Failed to save appointment:",
        error
      );

      alert(
        "Failed to save appointment."
      );
    }
  };

  /* =======================================================
     PATIENT LIST
  ======================================================= */

  const currentPatient =
    appointment?.patient;

  /*
   * Put the current patient first.
   * This guarantees that the old patient
   * exists in the Select even if he is not
   * included in the first API results.
   */

  const patientList = [
    ...(currentPatient
      ? [currentPatient]
      : []),

    ...patients.filter(
      (patient) =>
        patient.id !==
        currentPatient?.id
    ),
  ];

  console.log(
    "CURRENT PATIENT:",
    currentPatient
  );

  console.log(
    "PATIENT LIST:",
    patientList
  );
  /* =======================================================
     RENDER
  ======================================================= */

  return (
  <form
  id="appointment-form"
  onSubmit={handleSubmit(onSubmit)}
  className="space-y-6"
>
    {/* Patient */}
    <div className="space-y-2">
      <Label htmlFor="patient_id">
        Patient{" "}
        <span className="text-destructive">*</span>
      </Label>

      <Controller
        name="patient_id"
        control={control}
        render={({ field }) => (
          <Select
            value={field.value}
            onValueChange={field.onChange}
          >
            <SelectTrigger
              id="patient_id"
              className="w-full"
            >
              <SelectValue placeholder="Select patient" />
            </SelectTrigger>

            <SelectContent>
              {patientsLoading && (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  Loading patients...
                </div>
              )}

              {!patientsLoading &&
                patientList.length === 0 && (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    No patients found.
                  </div>
                )}

              {!patientsLoading &&
                patientList.map((patient) => {
                  const patientName =
                    patient.full_name ||
                    `${patient.first_name ?? ""} ${
                      patient.last_name ?? ""
                    }`.trim() ||
                    `Patient #${patient.id}`;

                  return (
                    <SelectItem
                      key={patient.id}
                      value={String(patient.id)}
                    >
                      {patientName}
                    </SelectItem>
                  );
                })}
            </SelectContent>
          </Select>
        )}
      />

      {errors.patient_id && (
        <p className="text-xs text-destructive">
          {errors.patient_id.message}
        </p>
      )}
    </div>

    {/* Date */}
    <div className="space-y-2">
      <Label htmlFor="date">
        Date{" "}
        <span className="text-destructive">*</span>
      </Label>

      <Input
        id="date"
        type="date"
        {...register("date")}
      />

      {errors.date && (
        <p className="text-xs text-destructive">
          {errors.date.message}
        </p>
      )}
    </div>

    {/* Time */}
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="start_time">
          Start Time{" "}
          <span className="text-destructive">*</span>
        </Label>

        <Input
          id="start_time"
          type="time"
          min={minimumStartTime}
          {...register("start_time")}
        />

        {errors.start_time && (
          <p className="text-xs text-destructive">
            {errors.start_time.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="end_time">
          End Time{" "}
          <span className="text-destructive">*</span>
        </Label>

        <Input
          id="end_time"
          type="time"
          {...register("end_time")}
        />

        {errors.end_time && (
          <p className="text-xs text-destructive">
            {errors.end_time.message}
          </p>
        )}
      </div>
    </div>

    {/* Status */}
    <div className="space-y-2">
      <Label>Status</Label>

      <Controller
        name="status"
        control={control}
        render={({ field }) => (
          <Select
            value={field.value}
            onValueChange={field.onChange}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="scheduled">
                Scheduled
              </SelectItem>

              <SelectItem value="confirmed">
                Confirmed
              </SelectItem>

              <SelectItem value="completed">
                Completed
              </SelectItem>

              <SelectItem value="cancelled">
                Cancelled
              </SelectItem>

              <SelectItem value="no_show">
                No Show
              </SelectItem>
            </SelectContent>
          </Select>
        )}
      />
    </div>

    {/* Reason */}
    <div className="space-y-2">
      <Label htmlFor="reason">
        Reason
      </Label>

      <Input
        id="reason"
        placeholder="e.g. Dental cleaning, consultation..."
        {...register("reason")}
      />
    </div>

    {/* First visit */}
    <div className="flex items-center gap-3">
      <Controller
        name="is_first_visit"
        control={control}
        render={({ field }) => (
          <Checkbox
            id="is_first_visit"
            checked={field.value}
            onCheckedChange={(checked) =>
              field.onChange(checked === true)
            }
          />
        )}
      />

      <Label
        htmlFor="is_first_visit"
        className="cursor-pointer text-sm font-normal"
      >
        This is the patient's first visit
      </Label>
    </div>

    {/* Notes */}
    <div className="space-y-2">
      <Label htmlFor="notes">
        Notes
      </Label>

      <Textarea
        id="notes"
        rows={4}
        placeholder="Add any notes about this appointment..."
        {...register("notes")}
      />
    </div>

    <button
      type="submit"
      disabled={isSubmitting}
      className="hidden"
    >
      {isEdit
        ? "Update Appointment"
        : "Create Appointment"}
    </button>
  </form>
);
}