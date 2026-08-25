import api from "@/lib/api";

export function isAuthenticated() {
  if (typeof window === "undefined") {
    return false;
  }

  const token = localStorage.getItem("token");

  return !!token;
}

/* -------------------------------------------------------------------------- */
/* CLINIC SETTINGS                                                            */
/* -------------------------------------------------------------------------- */

export type ClinicSettings = {
  id?: number;
  name?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  currency?: string | null;
  timezone?: string | null;
  appointment_duration?: number | null;
  working_hours?: Record<
    string,
    {
      label?: string;
      enabled?: boolean;
      from?: string;
      to?: string;
    }
  > | null;
};

export async function getClinicSettings(): Promise<{
  clinic: ClinicSettings;
}> {
  const response = await api.get<{
    clinic: ClinicSettings;
  }>("/clinic/settings");

  return response.data;
}

export async function updateClinicSettings(
  data: ClinicSettings,
): Promise<{
  clinic: ClinicSettings;
}> {
  const response = await api.put<{
    clinic: ClinicSettings;
  }>("/clinic/settings", data);

  return response.data;
}