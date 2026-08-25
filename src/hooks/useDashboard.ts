import { useEffect, useState } from "react";
import api from "@/lib/api";

export function useDashboard() {

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {

    api.get("/dashboard")
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setLoading(false);
      });

  }, []);


  return {
    data,
    loading,
  };
}