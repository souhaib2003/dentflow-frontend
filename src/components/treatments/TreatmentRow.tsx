
import { useState } from "react";
import { motion } from "framer-motion";
import { GripVertical, Trash2, Loader2 } from "lucide-react";

import api from "@/lib/api";

type Treatment = {
  id: number;
  title: string;
  description?: string | null;
  status: string;
  cost: string | number;
  tooth_number?: string | null;
};

const statusOptions = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const statusStyles: Record<string, string> = {
  planned: "bg-slate-500/10 text-slate-600 border-slate-500/20",
  in_progress: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  completed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
};

function formatMoney(value: string | number) {
  const amount = Number(value);

  return `${new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)} MAD`;
}

function getInitials(name?: string) {
  if (!name?.trim()) return "DF";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function TreatmentRow({
  treatment,
  index,
  patientName,
  onChanged,
}: {
  treatment: Treatment;
  index: number;
  patientName?: string;
  onChanged: () => Promise<void> | void;
}) {
  const [busy, setBusy] = useState(false);

  const changeStatus = async (status: string) => {
    if (busy || status === treatment.status) return;

    try {
      setBusy(true);

     await api.patch(`/treatments/${treatment.id}`, {
  status,
});

      await onChanged();
    } catch (err: any) {
      alert(
        err?.response?.data?.message ||
          "Could not update treatment status.",
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (busy) return;

    if (!window.confirm(`Delete "${treatment.title}"?`)) return;

    try {
      setBusy(true);
      await api.delete(`/treatments/${treatment.id}`);
      await onChanged();
    } catch (err: any) {
      alert(
        err?.response?.data?.message ||
          "Could not delete this treatment. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const currentStatus = treatment.status.toLowerCase();

  return (
    <motion.article
      initial={{ opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.18,
        delay: Math.min(index * 0.02, 0.16),
      }}
      className="group flex min-h-[90px] items-center gap-2.5 rounded-xl border border-border/80 bg-background px-3 py-3 transition-all hover:border-primary/25 hover:shadow-sm sm:gap-3.5 sm:px-4"
    >
      <GripVertical
        className="h-4 w-4 shrink-0 text-muted-foreground/45"
        aria-hidden="true"
      />

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[13px] font-semibold leading-5 text-foreground sm:text-sm">
          {treatment.title}
        </h3>

        <div className="mt-1.5 flex min-w-0 items-center gap-2">
          <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
            {index + 1}.
          </span>

          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[9px] font-bold text-primary ring-1 ring-primary/10"
            title={patientName || "Patient"}
          >
            {getInitials(patientName)}
          </span>

          <span className="truncate text-[11px] text-muted-foreground">
            {treatment.tooth_number
              ? `Tooth ${treatment.tooth_number}`
              : "Whole mouth"}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <p className="whitespace-nowrap text-[13px] font-semibold tabular-nums text-foreground sm:text-sm">
          {formatMoney(treatment.cost)}
        </p>

        <div className="relative">
          <select
            value={currentStatus}
            onChange={(e) => void changeStatus(e.target.value)}
            disabled={busy}
            aria-label={`Status of ${treatment.title}`}
            className={`h-7 max-w-[125px] cursor-pointer appearance-none rounded-lg border px-2.5 pr-5 text-[10px] font-bold outline-none transition focus:ring-2 focus:ring-primary/20 disabled:cursor-wait disabled:opacity-50 ${
              statusStyles[currentStatus] ??
              "border-border bg-muted text-muted-foreground"
            }`}
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {busy && (
            <Loader2 className="absolute right-1 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin" />
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => void remove()}
        disabled={busy}
        aria-label={`Delete ${treatment.title}`}
        title="Delete treatment"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-500/30 border-t-red-500" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </button>
    </motion.article>
  );
}
