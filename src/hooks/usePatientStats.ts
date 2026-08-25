import { useEffect, useState } from "react";
import api from "@/lib/api";

export function usePatientStats() {
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    new_this_month: 0,
    outstanding: 0,
  });

  async function fetchStats() {
    try {
      setLoading(true);

      const { data } = await api.get("/patients/stats");

      setStats(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    loading,
    refresh: fetchStats,
  };
}