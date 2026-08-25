import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import {
  AppShell,
  PageHeader,
} from "@/components/dental/AppShell";

import AppointmentCalendar, {
  type CalendarAppointment,
} from "@/components/appointments/AppointmentCalendar";

import NewAppointmentModal from "@/components/appointments/NewAppointmentModal";
import DeleteAppointmentDialog from "@/components/appointments/DeleteAppointmentDialog";
import AppointmentStats from "@/components/appointments/AppointmentStats";
import AppointmentToolbar from "@/components/appointments/AppointmentToolbar";
import AppointmentTodaySummary from "@/components/appointments/TodaySummary";
import AppointmentNextAppointment from "@/components/appointments/AppointmentNextAppointment";

import axios from "@/lib/api";

export const Route = createFileRoute("/appointments")({
  head: () => ({
    meta: [
      {
        title: "Appointments — DentFlow",
      },
      {
        name: "description",
        content:
          "Schedule, view and manage clinic appointments with a live calendar.",
      },
      {
        property: "og:title",
        content: "Appointments — DentFlow",
      },
      {
        property: "og:description",
        content:
          "Plan your clinic's day with a beautiful calendar and appointment queue.",
      },
    ],
  }),

  component: AppointmentsPage,
});

/* =========================================================
   API TYPES
========================================================= */

type ApiAppointment = {
  id: number;

  patient_id: number;

  patient?: {
    id: number;
    first_name: string;
    last_name: string;
    full_name?: string;
    phone?: string | null;
    email?: string | null;
  };

  starts_at: string;
  ends_at: string;

  status:
    | "scheduled"
    | "confirmed"
    | "completed"
    | "cancelled"
    | "no_show";

  reason: string | null;
  notes: string | null;
  is_first_visit: boolean;
};

/* =========================================================
   HELPERS
========================================================= */

function formatTime(dateString: string) {
  const date = new Date(dateString);

  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatDate(dateString: string) {
  const date = new Date(dateString);

  return date.toLocaleDateString("en-GB");
}

function mapStatus(
  status: ApiAppointment["status"]
): CalendarAppointment["status"] {
  switch (status) {
    case "confirmed":
      return "confirmed";

    case "completed":
      return "completed";

    case "cancelled":
      return "cancelled";

    case "no_show":
      return "cancelled";

    case "scheduled":
    default:
      return "waiting";
  }
}

function mapAppointment(
  appointment: ApiAppointment
): CalendarAppointment {
  const patientName =
    appointment.patient?.full_name ||
    `${appointment.patient?.first_name ?? ""} ${
      appointment.patient?.last_name ?? ""
    }`.trim() ||
    `Patient #${appointment.patient_id}`;

  return {
    id: appointment.id,

    start: formatTime(appointment.starts_at),

    end: formatTime(appointment.ends_at),

    date: formatDate(appointment.starts_at),

    patient: patientName,

    phone:
      appointment.patient?.phone ??
      undefined,

    treatment:
      appointment.reason ??
      "Appointment",

    doctor: "Dr. Karim",

    status: mapStatus(
      appointment.status
    ),

    notes:
      appointment.notes ??
      undefined,
  };
}

function getErrorMessage(
  error: unknown,
  fallback: string
) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    return (
      response?.data?.message ??
      fallback
    );
  }

  return fallback;
}

/* =========================================================
   PAGE
========================================================= */

function AppointmentsPage() {
  /* =======================================================
     APPOINTMENT MODAL
  ======================================================= */
 const [search, setSearch] = useState("");
const [statusFilter, setStatusFilter] = useState("all");
  const [
    appointmentModalOpen,
    setAppointmentModalOpen,
  ] = useState(false);

  const [
    editingAppointment,
    setEditingAppointment,
  ] = useState<ApiAppointment | null>(null);

  /* =======================================================
     DELETE DIALOG
  ======================================================= */

  const [
    deleteAppointmentOpen,
    setDeleteAppointmentOpen,
  ] = useState(false);

  const [
    appointmentToDelete,
    setAppointmentToDelete,
  ] = useState<CalendarAppointment | null>(
    null
  );

  /* =======================================================
     APPOINTMENTS
  ======================================================= */

  const [
    appointments,
    setAppointments,
  ] = useState<CalendarAppointment[]>(
    []
  );

  const [loading, setLoading] =
    useState(true);

  const [
    actionLoading,
    setActionLoading,
  ] = useState(false);

  /* =======================================================
     FETCH APPOINTMENTS
  ======================================================= */

  const fetchAppointments =
    useCallback(async () => {
      try {
        setLoading(true);

        const response =
          await axios.get(
            "/appointments"
          );

        console.log(
          "APPOINTMENTS API:",
          response.data
        );

        const apiAppointments: ApiAppointment[] =
          response.data?.data ??
          response.data ??
          [];

        setAppointments(
          apiAppointments.map(
            mapAppointment
          )
        );
      } catch (error) {
        console.error(
          "Failed to fetch appointments:",
          error
        );

        alert(
          getErrorMessage(
            error,
            "Failed to load appointments."
          )
        );
      } finally {
        setLoading(false);
      }
    }, []);

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const filteredAppointments = appointments.filter(
  (appointment) => {
    const matchesSearch =
      search.trim() === "" ||
      appointment.patient
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "scheduled" &&
        appointment.status === "waiting") ||
      (statusFilter === "confirmed" &&
        appointment.status === "confirmed") ||
      (statusFilter === "completed" &&
        appointment.status === "completed") ||
      (statusFilter === "cancelled" &&
        appointment.status === "cancelled");

    return (
      matchesSearch &&
      matchesStatus
    );
  }
);

  /* =======================================================
     NEW APPOINTMENT
  ======================================================= */

  const handleNewAppointment =
    useCallback(() => {
      // مهم: New = ما كاين حتى appointment
      setEditingAppointment(null);

      setAppointmentModalOpen(true);
    }, []);

  /* =======================================================
     EDIT APPOINTMENT
  ======================================================= */

  const handleEdit =
    useCallback(
      async (
        appointment: CalendarAppointment
      ) => {
        try {
          setActionLoading(true);

          const response =
            await axios.get(
              `/appointments/${appointment.id}`
            );

          console.log(
            "EDIT APPOINTMENT API:",
            response.data
          );

          const apiAppointment: ApiAppointment =
            response.data?.data ??
            response.data;

          setEditingAppointment(
            apiAppointment
          );

          setAppointmentModalOpen(true);
        } catch (error) {
          console.error(
            "Failed to load appointment:",
            error
          );

          alert(
            getErrorMessage(
              error,
              "Failed to load appointment."
            )
          );
        } finally {
          setActionLoading(false);
        }
      },
      []
    );

  /* =======================================================
     CLOSE CREATE / EDIT MODAL
  ======================================================= */

  const handleCloseModal =
    useCallback(() => {
      setAppointmentModalOpen(false);

      setEditingAppointment(null);
    }, []);

  /* =======================================================
     APPOINTMENT SUCCESS
  ======================================================= */

  const handleAppointmentSuccess =
    useCallback(async () => {
      setAppointmentModalOpen(false);

      setEditingAppointment(null);

      await fetchAppointments();
    }, [fetchAppointments]);

  /* =======================================================
     UPDATE STATUS
  ======================================================= */

  const updateAppointmentStatus =
    useCallback(
      async (
        appointment: CalendarAppointment,
        status:
          | "completed"
          | "cancelled"
      ) => {
        try {
          setActionLoading(true);

          await axios.patch(
            `/appointments/${appointment.id}`,
            {
              status,
            }
          );

          await fetchAppointments();
        } catch (error) {
          console.error(
            "Failed to update appointment:",
            error
          );

          alert(
            getErrorMessage(
              error,
              "Failed to update appointment."
            )
          );
        } finally {
          setActionLoading(false);
        }
      },
      [fetchAppointments]
    );

  /* =======================================================
     CANCEL APPOINTMENT
  ======================================================= */

  const handleCancel =
    useCallback(
      async (
        appointment: CalendarAppointment
      ) => {
        const confirmed =
          window.confirm(
            `Cancel appointment for ${appointment.patient}?`
          );

        if (!confirmed) {
          return;
        }

        await updateAppointmentStatus(
          appointment,
          "cancelled"
        );
      },
      [updateAppointmentStatus]
    );

  /* =======================================================
     Complete 
  ======================================================= */
const handleComplete = useCallback(
  async (appointment: CalendarAppointment) => {
    try {
      setActionLoading(true);

      await axios.patch(
        `/appointments/${appointment.id}`,
        {
          status: "completed",
        }
      );

      await fetchAppointments();
    } catch (error) {
      console.error(
        "Failed to complete appointment:",
        error
      );

      alert(
        getErrorMessage(
          error,
          "Failed to complete appointment."
        )
      );
    } finally {
      setActionLoading(false);
    }
  },
  [fetchAppointments]
);
  
  /* =======================================================
     CLOSE DELETE POPUP
  ======================================================= */

  const handleCloseDeleteDialog =
    useCallback(() => {
      setDeleteAppointmentOpen(false);

      setAppointmentToDelete(null);
    }, []);

  /* =======================================================
     DELETE SUCCESS
  ======================================================= */

  const handleDeleteSuccess =
    useCallback(async () => {
      setDeleteAppointmentOpen(false);

      setAppointmentToDelete(null);

      await fetchAppointments();
    }, [fetchAppointments]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
  <AppShell>
    <div className="space-y-8">

      {/* Page Header */}
      <PageHeader
        title="Appointments"
        description={`${appointments.length} appointments`}
        actions={
          <button
            type="button"
            onClick={handleNewAppointment}
            disabled={actionLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            New Appointment
          </button>
        }
      />
       <AppointmentStats appointments={appointments} />


      <AppointmentToolbar
  search={search}
  setSearch={setSearch}
  status={statusFilter}
  setStatus={setStatusFilter}
/>
      {/* Calendar */}
     <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
  {/* CALENDAR */}
  <AppointmentCalendar
    appointments={filteredAppointments}
    loading={loading}
    onEdit={handleEdit}
    onComplete={handleComplete}
    onCancel={() => {
      fetchAppointments();
    }}
    onDelete={() => {
      fetchAppointments();
    }}
  />

  {/* RIGHT SIDEBAR */}
  <div className="space-y-6">
  <AppointmentTodaySummary
    appointments={appointments}
  />

  <AppointmentNextAppointment
    appointments={appointments}
  />
</div>
</div>

      {/* Create / Edit Modal */}
      <NewAppointmentModal
        open={appointmentModalOpen}
        onClose={handleCloseModal}
        appointment={editingAppointment}
        onSuccess={handleAppointmentSuccess}
      />

      {/* Delete Dialog */}
      <DeleteAppointmentDialog
        open={deleteAppointmentOpen}
        appointment={appointmentToDelete}
        onClose={handleCloseDeleteDialog}
        onSuccess={handleDeleteSuccess}
      />

    </div>
  </AppShell>
);}