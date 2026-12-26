import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";

type Treatment = {
  id: number;
  title: string;
  status: string;
  tooth_number?: string | null;
};

type OdontogramProps = {
  treatments: Treatment[];
  onPick?: (tooth: number) => void;
};

const PERMANENT_UPPER = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
];
const PERMANENT_LOWER = [
  48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
];
const PRIMARY_UPPER = [55, 54, 53, 52, 51, 61, 62, 63, 64, 65];
const PRIMARY_LOWER = [85, 84, 83, 82, 81, 71, 72, 73, 74, 75];

const TOOTH_SHAPES = {
  incisor:
    "M16 34 C17 14 19 4 20 4 C21 4 23 14 24 34 C29 40 29 54 27 58 L13 58 C11 54 11 40 16 34 Z",
  canine:
    "M15 32 C16 12 19 2 20 2 C21 2 24 12 25 32 C30 40 30 50 20 60 C10 50 10 40 15 32 Z",
  premolar:
    "M13 34 C11 18 15 6 18 8 L20 22 L22 8 C25 6 29 18 27 34 C33 40 32 54 26 58 L20 55 L14 58 C8 54 7 40 13 34 Z",
  molar:
    "M8 34 C4 18 8 4 13 6 L17 28 L20 10 L23 28 L27 6 C32 4 36 18 32 34 C39 40 38 54 31 58 L20 55 L9 58 C2 54 1 40 8 34 Z",
};

type ToothType = keyof typeof TOOTH_SHAPES;
type ToothStatus = "empty" | "planned" | "in_progress" | "completed" | "cancelled";

const STATUS_STYLES: Record<ToothStatus, string> = {
  empty: "text-slate-500 hover:bg-slate-100",
  planned: "bg-amber-50 text-amber-700 hover:bg-amber-100",
  in_progress: "bg-blue-50 text-blue-700 hover:bg-blue-100",
  completed: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  cancelled: "bg-rose-50 text-rose-600 hover:bg-rose-100",
};

const STATUS_LABELS: Record<ToothStatus, string> = {
  empty: "No treatment",
  planned: "Planned",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

function normalizeStatus(status: string): string {
  return status.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function getToothType(number: number, primary: boolean): ToothType {
  const position = number % 10;

  if (position <= 2) return "incisor";
  if (position === 3) return "canine";

  // Primary teeth have no premolars: positions 4 and 5 are molars.
  if (primary) return "molar";

  return position <= 5 ? "premolar" : "molar";
}

function getToothStatus(items: Treatment[]): ToothStatus {
  if (items.length === 0) return "empty";

  const statuses = items.map((item) => normalizeStatus(item.status));
  const activeStatuses = statuses.filter((status) => status !== "cancelled");

  if (activeStatuses.length === 0) return "cancelled";
  if (activeStatuses.includes("in_progress")) return "in_progress";
  if (activeStatuses.includes("planned")) return "planned";
  if (activeStatuses.every((status) => status === "completed")) {
    return "completed";
  }

  // Unknown statuses are displayed as planned rather than silently as empty.
  return "planned";
}

function Tooth({
  number,
  upper,
  primary,
  status,
  selected,
  count,
  onClick,
}: {
  number: number;
  upper: boolean;
  primary: boolean;
  status: ToothStatus;
  selected: boolean;
  count: number;
  onClick: () => void;
}) {
  const type = getToothType(number, primary);
  const shape = TOOTH_SHAPES[type];

  const crown = (
    <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
      <rect
        x={type === "incisor" ? 3 : 4}
        y={type === "incisor" ? 8 : 4}
        width={type === "incisor" ? 26 : 24}
        height={type === "incisor" ? 16 : 24}
        rx={type === "molar" ? 8 : type === "incisor" ? 5 : 12}
        fill="currentColor"
        fillOpacity=".16"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M10 16 H22 M16 10 V22"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity=".7"
      />
    </svg>
  );

  const roots = (
    <svg
      viewBox="0 0 40 62"
      className={`h-10 w-8 ${upper ? "" : "rotate-180"}`}
      aria-hidden="true"
    >
      <path
        d={shape}
        fill="currentColor"
        fillOpacity=".12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`Tooth ${number}: ${STATUS_LABELS[status]}`}
      title={`Tooth ${number} · ${STATUS_LABELS[status]} · ${count} procedure${count === 1 ? "" : "s"}`}
      className={`group relative flex min-w-0 flex-col items-center justify-center rounded-xl px-0.5 py-2 transition duration-150 ${STATUS_STYLES[status]} ${
        selected
          ? "z-10 scale-105 ring-2 ring-violet-500 ring-offset-2 ring-offset-white"
          : "hover:-translate-y-0.5"
      }`}
    >
      {upper ? (
        <>
          {roots}
          {crown}
        </>
      ) : (
        <>
          {crown}
          {roots}
        </>
      )}

      <span className="mt-1 text-[10px] font-semibold tabular-nums">
        {number}
      </span>

      {selected && (
        <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-violet-600 text-white shadow-sm">
          <Check size={10} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

export default function Odontogram({
  treatments,
  onPick,
}: OdontogramProps) {
  const [primary, setPrimary] = useState(false);
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);

  const teeth = useMemo(
    () => (primary
      ? { upper: PRIMARY_UPPER, lower: PRIMARY_LOWER }
      : { upper: PERMANENT_UPPER, lower: PERMANENT_LOWER }),
    [primary],
  );

  const treatmentsByTooth = useMemo(() => {
    const grouped = new Map<number, Treatment[]>();

    for (const treatment of treatments) {
      if (treatment.tooth_number == null || treatment.tooth_number === "") {
        continue;
      }

      const number = Number(treatment.tooth_number);
      if (!Number.isInteger(number)) continue;

      const current = grouped.get(number) ?? [];
      current.push(treatment);
      grouped.set(number, current);
    }

    return grouped;
  }, [treatments]);

  const shownTreatments = useMemo(() => {
    if (selectedTooth === null) return treatments;
    return treatments.filter(
      (item) => String(item.tooth_number ?? "") === String(selectedTooth),
    );
  }, [selectedTooth, treatments]);

  const renderArch = (
    label: string,
    numbers: number[],
    upper: boolean,
  ) => (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          {label}
        </p>
        <span className="text-[10px] text-slate-400">
          {numbers.length} teeth
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div
          className="grid min-w-[520px] gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${numbers.length}, minmax(0, 1fr))`,
          }}
        >
          {numbers.map((number) => {
            const items = treatmentsByTooth.get(number) ?? [];
            const status = getToothStatus(items);

            return (
              <Tooth
                key={number}
                number={number}
                upper={upper}
                primary={primary}
                status={status}
                selected={selectedTooth === number}
                count={items.length}
                onClick={() => {
                  const next = selectedTooth === number ? null : number;
                  setSelectedTooth(next);
                  if (next !== null) onPick?.(next);
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );

  const legend: { status: ToothStatus; label: string; dot: string }[] = [
    { status: "planned", label: "Planned", dot: "bg-amber-500" },
    { status: "in_progress", label: "In progress", dot: "bg-blue-500" },
    { status: "completed", label: "Completed", dot: "bg-emerald-500" },
    { status: "cancelled", label: "Cancelled", dot: "bg-rose-500" },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Dental chart
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Select a tooth to view or add a procedure
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          {[
            { label: "Permanent", value: false },
            { label: "Primary", value: true },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => {
                setPrimary(option.value);
                setSelectedTooth(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                primary === option.value
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              aria-pressed={primary === option.value}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      <div className="space-y-5 p-4 sm:p-5">
        {renderArch("Upper arch", teeth.upper, true)}

        <div className="border-t border-dashed border-slate-200" />

        {renderArch("Lower arch", teeth.lower, false)}

        <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-100 pt-4">
          {legend.map((item) => (
            <div key={item.status} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-full ${item.dot}`} />
              <span className="text-[11px] text-slate-500">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {selectedTooth !== null && (
          <div className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/70 px-3.5 py-3">
            <div>
              <p className="text-sm font-semibold text-violet-900">
                Tooth {selectedTooth}
              </p>
              <p className="mt-0.5 text-xs text-violet-700">
                {shownTreatments.length} associated procedure
                {shownTreatments.length === 1 ? "" : "s"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTooth(null)}
              className="rounded-lg p-2 text-violet-600 transition hover:bg-white"
              aria-label="Clear tooth selection"
              title="Clear selection"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <h3 className="text-xs font-semibold text-slate-700">
              {selectedTooth === null
                ? "Procedures"
                : `Tooth ${selectedTooth} procedures`}
            </h3>
            <span className="text-[10px] text-slate-400">
              {shownTreatments.length} total
            </span>
          </div>

          {shownTreatments.length === 0 ? (
            <p className="px-4 py-5 text-center text-xs text-slate-400">
              No procedures found.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {shownTreatments.map((treatment) => {
                const status = normalizeStatus(treatment.status);
                const statusLabel = status.replace(/_/g, " ");

                return (
                  <div
                    key={treatment.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-800">
                        {treatment.title}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {treatment.tooth_number
                          ? `Tooth ${treatment.tooth_number}`
                          : "Whole mouth"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium capitalize ${
                        status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : status === "in_progress"
                            ? "bg-blue-50 text-blue-700"
                            : status === "cancelled"
                              ? "bg-rose-50 text-rose-600"
                              : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
