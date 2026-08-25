import { useCallback, useEffect, useState } from "react";
import axios from "@/lib/api";

export type ApiAppointment = {
  id: number;
  clinic_id: number;
  patient_id: number;

  patient?: {
    id: number;
    first_name: string;
    last_name: string;
    full_name: string;
  };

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
  is_first_visit: boolean;

  created_at: string;
  updated_at: string;
};

export function useAppointments() {
  const [appointments, setAppointments] = useState<ApiAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get("/appointments");

      console.log("APPOINTMENTS API:", response.data);

      setAppointments(response.data.data ?? []);
    } catch (error: any) {
      console.error(
        "Failed to fetch appointments:",
        error
      );

      setError(
        error?.response?.data?.message ||
          "Failed to load appointments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return {
    appointments,
    loading,
    error,
    refetch: fetchAppointments,
  };
}