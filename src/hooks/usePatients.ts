import { useEffect, useState } from "react";
import axios from "@/lib/api";

export function usePatients(
  page = 1,
  search = "",
  perPage = 6,
  status = "",
  gender = "",
  sort = "newest"
) {
  const [loading, setLoading] = useState(true);

  const [patients, setPatients] = useState<any[]>([]);

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 10,
  });
   
  useEffect(() => {
  fetchPatients();
}, [page, search, perPage, status, gender, sort]);

  async function fetchPatients() {
    try {
      setLoading(true);

      const { data } = await axios.get("/patients", {
        params: {
  page,
  search,
  per_page: perPage,
  status,
  gender,
  sort,
},
      });

      setPatients(data.data);

      setPagination({
        current_page: data.meta.current_page,
        last_page: data.meta.last_page,
        total: data.meta.total,
        per_page: data.meta.per_page,
      });
    } finally {
      setLoading(false);
    }
  }

  return {
    patients,
    pagination,
    loading,
    refresh: fetchPatients,
  };
}