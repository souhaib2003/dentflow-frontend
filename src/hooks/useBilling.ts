import { useCallback, useEffect, useState } from "react";

import api from "@/lib/api";

import type {
  BillingSummary,
  Invoice,
  PaginatedResponse,
  Patient,
  Payment,
} from "@/types/billing";

function extractData<T>(response: any): T {
  return response?.data?.data ?? response?.data ?? response;
}

export function useBilling() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [summary, setSummary] =
    useState<BillingSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBilling = useCallback(
    async (refresh = false) => {
      try {
        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const [
          summaryResponse,
          invoicesResponse,
          paymentsResponse,
        ] = await Promise.all([
          api.get("/billing/summary"),
          api.get("/invoices"),
          api.get("/payments"),
        ]);

        const summaryData =
          extractData<BillingSummary>(
            summaryResponse,
          );

        const invoicesData =
          extractData<
            PaginatedResponse<Invoice> | Invoice[]
          >(invoicesResponse);

        const paymentsData =
          extractData<
            PaginatedResponse<Payment> | Payment[]
          >(paymentsResponse);

        setSummary(summaryData ?? null);

        setInvoices(
          Array.isArray(invoicesData)
            ? invoicesData
            : invoicesData?.data ?? [],
        );

        setPayments(
          Array.isArray(paymentsData)
            ? paymentsData
            : paymentsData?.data ?? [],
        );
      } catch (err: any) {
        console.error("Billing loading error:", err);

        setError(
          err?.response?.data?.message ||
            err?.response?.data?.error ||
            err?.message ||
            "Unable to load billing data.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  const loadPatients = useCallback(async () => {
    try {
      const response = await api.get("/patients");

      const data =
        extractData<
          PaginatedResponse<Patient> | Patient[]
        >(response);

      setPatients(
        Array.isArray(data)
          ? data
          : data?.data ?? [],
      );
    } catch (err) {
      console.error("Patients loading error:", err);
    }
  }, []);

  useEffect(() => {
    loadBilling();
    loadPatients();
  }, [loadBilling, loadPatients]);

  return {
    invoices,
    payments,
    patients,
    summary,

    loading,
    refreshing,
    error,

    reload: loadBilling,
  };
}