import { useEffect, useState } from "react";
import api from "@/lib/api";

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
}

interface Professional {
  id: number;
  name: string;
}

interface TreatmentPlanFormProps {
  patients: Patient[];
  plan?: any;
  onSuccess?: () => void;
}

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:opacity-60";

export default function TreatmentPlanForm({
  patients,
  plan,
  onSuccess,
}: TreatmentPlanFormProps) {
  const [form, setForm] = useState({
    patient_id: String(plan?.patient_id ?? ""),
    title: plan?.title ?? "",
    assigned_to: String(plan?.assigned_to ?? ""),
    diagnosis_notes: plan?.diagnosis_notes ?? "",
    internal_notes: plan?.internal_notes ?? "",
  });
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // bddel "/users" b endpoint dyal les professionnels 3ndk
    api
      .get("/users")
      .then((res) => setProfessionals(res.data.data ?? res.data))
      .catch(() => setError("Failed to load professionals."));
  }, []);

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    if (!form.patient_id) return setError("Please select a patient.");
    if (!form.title.trim()) return setError("Title is required.");

    const payload = {
      patient_id: Number(form.patient_id),
      title: form.title.trim(),
      assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      diagnosis_notes: form.diagnosis_notes.trim() || null,
      internal_notes: form.internal_notes.trim() || null,
      // makaybanoch f l form, walakin l backend ymkn yحتاجhom
      status: plan?.status ?? "planned",
      priority: plan?.priority ?? "medium",
    };

    try {
      setLoading(true);
      if (plan?.id) {
        await api.put(`/treatment-plans/${plan.id}`, payload);
      } else {
        await api.post("/treatment-plans", payload);
      }
      onSuccess?.();
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Failed to save treatment plan.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form id="treatment-plan-form" onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-red-600">{error}</p>}

      <label className="block space-y-1.5 text-xs font-semibold">
        <span>Patient *</span>
        <select
          value={form.patient_id}
          onChange={(e) => update("patient_id", e.target.value)}
          disabled={loading}
          className={`${fieldClass} h-11`}
        >
          <option value="">Select a patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.first_name} {p.last_name}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1.5 text-xs font-semibold">
        <span>Title *</span>
        <input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          disabled={loading}
          className={`${fieldClass} h-11`}
        />
      </label>

    

      <label className="block space-y-1.5 text-xs font-semibold">
        <span>Diagnosis notes</span>
        <textarea
          rows={3}
          value={form.diagnosis_notes}
          onChange={(e) => update("diagnosis_notes", e.target.value)}
          disabled={loading}
          className={`${fieldClass} py-2`}
        />
      </label>

      <label className="block space-y-1.5 text-xs font-semibold">
        <span>Internal notes</span>
        <textarea
          rows={3}
          value={form.internal_notes}
          onChange={(e) => update("internal_notes", e.target.value)}
          disabled={loading}
          className={`${fieldClass} py-2`}
        />
      </label>
    </form>
  );
}