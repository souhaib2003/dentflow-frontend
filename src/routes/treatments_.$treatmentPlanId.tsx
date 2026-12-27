import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CircleDollarSign,
  Edit3,
  MoreHorizontal,
  Plus,
  Stethoscope,
  UserRound,
  X,
  Loader2,
} from "lucide-react";
import { motion, type Variants } from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";

import { AppShell } from "@/components/dental/AppShell";
import AddTreatmentModal from "@/components/treatments/AddTreatmentModal";
import Odontogram from "@/components/treatments/Odontogram";
import TreatmentRow from "@/components/treatments/TreatmentRow";
import TreatmentCatalog from "@/components/treatments/TreatmentCatalog";
import { usePricePrompt } from "@/components/treatments/PriceModal";
import api from "@/lib/api";

export const Route = createFileRoute("/treatments_/$treatmentPlanId")({
  component: TreatmentPlanPage,
});

type Icon = ComponentType<{ className?: string }>;

type Treatment = {
  id: number;
  title: string;
  description?: string | null;
  status: string;
  cost: string | number;
  tooth_number?: string | null;
};

type TreatmentPlan = {
  id: number;
  title: string;
  description?: string | null;
  status: string;
  priority?: string | null;
  patient?: {
    id: number;
    first_name: string;
    last_name: string;
    full_name?: string | null;
  } | null;
  treatments?: Treatment[];
  progress?: {
    percentage: number;
    total: number;
    completed: number;
    in_progress: number;
    planned: number;
    cancelled: number;
  } | null;
};

const pageVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

function TreatmentPlanPage() {
  const { treatmentPlanId } = Route.useParams();

  const [plan, setPlan] = useState<TreatmentPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addProcedureOpen, setAddProcedureOpen] = useState(false);

  // A selected catalog treatment is "armed" until a tooth is chosen.
  const [armed, setArmed] = useState<string | null>(null);
  const [addingProcedure, setAddingProcedure] = useState(false);

  // A ref prevents two rapid clicks from starting two modals/API requests
  // before React has rendered the updated addingProcedure state.
  const addingProcedureRef = useRef(false);

  const { askPrice, priceDialog } = usePricePrompt();

  const loadPlan = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setLoading(true);
        setError("");

        const response = await api.get(
          `/treatment-plans/${treatmentPlanId}`,
        );

        setPlan(response.data?.data ?? response.data);
      } catch (err: any) {
        console.error("Treatment plan error:", err?.response?.data ?? err);
        setError(
          err?.response?.data?.message || "Failed to load treatment plan.",
        );
      } finally {
        setLoading(false);
      }
    },
    [treatmentPlanId],
  );

  const addProcedure = useCallback(
    async (title: string, tooth?: number) => {
      if (addingProcedureRef.current) return;
      if (!plan?.patient?.id || !plan.id) {
        alert("Patient or treatment plan information is missing.");
        return;
      }

      addingProcedureRef.current = true;
      setAddingProcedure(true);

      try {
        const cost = await askPrice({ procedure: title, tooth });

        // Cancel leaves the selected catalog treatment armed so the user
        // can choose another tooth or cancel the selection manually.
        if (cost === null) return;

        await api.post("/treatments", {
          patient_id: plan.patient.id,
          treatment_plan_id: plan.id,
          title,
          tooth_number: tooth ? String(tooth) : null,
          cost,
          status: "planned",
        });

        setArmed(null);
        await loadPlan(true);
      } catch (err: any) {
        console.error("Could not add treatment:", err?.response?.data ?? err);
        alert(
          err?.response?.data?.message || "Could not add the procedure.",
        );
      } finally {
        addingProcedureRef.current = false;
        setAddingProcedure(false);
      }
    },
    [askPrice, loadPlan, plan],
  );

  useEffect(() => {
    void loadPlan();
  }, [loadPlan]);

  if (loading) return <TreatmentPlanSkeleton />;

  if (error) {
    return (
      <AppShell hideHeader>
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="rounded-[28px] border border-red-200 bg-red-50 p-6 dark:border-red-900/40 dark:bg-red-950/20">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                <Stethoscope className="h-5 w-5" />
              </div>
              <h1 className="mt-5 text-xl font-bold text-red-700 dark:text-red-400">
                Failed to load treatment plan
              </h1>
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
              <p className="mt-3 text-xs text-red-500">
                Plan ID: {treatmentPlanId}
              </p>
              <button
                type="button"
                onClick={() => void loadPlan()}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!plan) {
    return (
      <AppShell hideHeader>
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1500px] rounded-[28px] border border-border bg-card p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Stethoscope className="h-6 w-6" />
            </div>
            <h1 className="mt-5 text-xl font-bold">Treatment plan not found</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              No treatment plan was returned for ID {treatmentPlanId}.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  const patientName =
    plan.patient?.full_name ||
    `${plan.patient?.first_name ?? ""} ${plan.patient?.last_name ?? ""}`.trim() ||
    "Unknown Patient";

  const treatments = plan.treatments ?? [];
  const progress = clamp(Number(plan.progress?.percentage ?? 0), 0, 100);
  const completedCount = plan.progress?.completed ?? 0;
  const totalProcedures = plan.progress?.total ?? treatments.length;

  return (
    <AppShell hideHeader>
      <motion.div
        initial="hidden"
        animate="show"
        variants={pageVariants}
        className="min-h-full bg-background"
      >
        <div className="mx-auto max-w-[1500px] space-y-6 px-4 pb-4 pt-3 sm:px-6 sm:pb-6 lg:px-8 lg:pb-8">
          {/* TOP BAR */}
          <div className="flex items-center justify-between">
            <Link
              to="/treatments"
              className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card shadow-sm transition-all duration-300 group-hover:-translate-x-0.5 group-hover:border-primary/30 group-hover:bg-primary/5">
                <ArrowLeft className="h-4 w-4" />
              </span>
              <span className="hidden sm:block">Treatment Plans</span>
            </Link>

            <button
              type="button"
              aria-label="More options"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition-all duration-300 hover:border-primary/30 hover:bg-primary/5 hover:text-foreground"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* HERO */}
          <motion.section
            variants={itemVariants}
            className="relative overflow-hidden rounded-[32px] border border-border bg-gradient-to-br from-card via-card to-primary/[0.05] shadow-sm"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary/[0.07] blur-3xl" />

            <div className="relative p-6 sm:p-8 lg:p-10">
              <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
                {/* PLAN INFORMATION */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-muted px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      PLAN #{plan.id}
                    </span>

                    <StatusBadge status={plan.status} />

                    {plan.priority && (
                      <PriorityBadge priority={plan.priority} />
                    )}
                  </div>

                  <h1 className="mt-7 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    {plan.title}
                  </h1>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <UserRound className="h-5 w-5" />
                    </div>

                    <span className="text-base font-semibold text-foreground">
                      {patientName}
                    </span>

                    <span className="text-sm text-muted-foreground">
                      #{plan.patient?.id ?? "—"}
                    </span>
                  </div>

                  {plan.description && (
                    <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                      {plan.description}
                    </p>
                  )}

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => setAddProcedureOpen(true)}
                      className="inline-flex h-12 items-center gap-2.5 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-md"
                    >
                      <Plus className="h-5 w-5" />
                      Add Procedure
                    </button>
                  </div>
                </div>

                {/* TREATMENT PROGRESS */}
                <div className="flex shrink-0 items-center gap-5 rounded-[26px] border border-border bg-background/80 p-5 shadow-sm backdrop-blur-md sm:min-w-[350px] sm:p-6">
                  <ProgressRing progress={progress} />

                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Treatment Progress
                    </p>

                    <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                      {Math.round(progress)}%
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {completedCount} of {totalProcedures} procedures completed
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ODONTOGRAM + PROCEDURES */}
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(360px,1fr)]">
            <div className="space-y-4">
              {armed && (
                <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-primary/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                      Treatment selected
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {armed}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Click a tooth on the odontogram to assign this treatment.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setArmed(null)}
                    disabled={addingProcedure}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel selection
                  </button>
                </div>
              )}

              {addingProcedure && (
                <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Processing treatment. Please wait...
                </div>
              )}

              <Odontogram
                treatments={treatments}
                onPick={
                  armed && !addingProcedure
                    ? (tooth) => void addProcedure(armed, tooth)
                    : undefined
                }
              />

              <TreatmentCatalog
                selected={armed}
                onSelect={(name, wholeMouth) => {
                  if (addingProcedure) return;

                  if (wholeMouth) {
                    void addProcedure(name);
                  } else {
                    setArmed(name);
                  }
                }}
                onCancel={() => {
                  if (!addingProcedure) setArmed(null);
                }}
              />
            </div>

            <motion.section
              variants={itemVariants}
              className="overflow-hidden rounded-[30px] border border-border bg-card shadow-sm"
            >
              <div className="flex flex-col gap-4 border-b border-border px-5 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3">
                  <IconBox
                    icon={Stethoscope}
                    className="bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  />
                  <div>
                    <h2 className="font-semibold">Procedures</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {totalProcedures} procedure
                      {totalProcedures === 1 ? "" : "s"} in this treatment plan
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAddProcedureOpen(true)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 text-sm font-semibold text-primary transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/10 hover:shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>

              {treatments.length > 0 ? (
                <div className="max-h-[520px] space-y-3 overflow-y-auto p-4">
                  {treatments.map((treatment, index) => (
                    <TreatmentRow
                      key={treatment.id}
                      treatment={treatment}
                      index={index}
                      onChanged={() => void loadPlan(true)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyProcedures
                  onAddProcedure={() => setAddProcedureOpen(true)}
                />
              )}
            </motion.section>
          </div>
        </div>
      </motion.div>

      <AddTreatmentModal
        open={addProcedureOpen}
        onClose={() => setAddProcedureOpen(false)}
        patientId={plan.patient?.id ?? 0}
        treatmentPlanId={plan.id}
        patientName={patientName}
        planTitle={plan.title}
        onSuccess={() => {
          setAddProcedureOpen(false);
          void loadPlan(true);
        }}
      />

      {priceDialog}
    </AppShell>
  );
}

function IconBox({
  icon: Icon,
  className,
}: {
  icon: Icon;
  className: string;
}) {
  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${className}`}
    >
      <Icon className="h-[18px] w-[18px]" />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active:
      "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    completed:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    cancelled: "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[10px] font-bold capitalize ${
        styles[status.toLowerCase()] ??
        "border-border bg-muted text-muted-foreground"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status.replaceAll("_", " ")}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    high: "border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    urgent: "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
  };

  return (
    <span
      className={`rounded-xl border px-2.5 py-1.5 text-[10px] font-bold capitalize ${
        styles[priority.toLowerCase()] ??
        "border-border bg-muted text-muted-foreground"
      }`}
    >
      {priority} priority
    </span>
  );
}

function ProgressRing({ progress }: { progress: number }) {
  const radius = 27;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative h-[74px] w-[74px] shrink-0">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="text-muted"
        />
        <motion.circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          className="text-primary"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold">{Math.round(progress)}%</span>
      </div>
    </div>
  );
}

function EmptyProcedures({
  onAddProcedure,
}: {
  onAddProcedure: () => void;
}) {
  return (
    <div className="px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
        <Stethoscope className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-semibold">No procedures yet</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        Add the procedures required for this treatment plan to start
        tracking the patient's progress.
      </p>
      <button
        type="button"
        onClick={onAddProcedure}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
      >
        <Plus className="h-4 w-4" />
        Add Procedure
      </button>
    </div>
  );
}

function TreatmentPlanSkeleton() {
  return (
    <AppShell hideHeader>
      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-[1500px] space-y-6">
          <div className="flex justify-between">
            <div className="h-9 w-40 animate-pulse rounded-xl bg-muted" />
            <div className="h-9 w-9 animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="h-[240px] animate-pulse rounded-[30px] bg-muted" />
          <div className="h-[420px] animate-pulse rounded-[30px] bg-muted" />
        </div>
      </div>
    </AppShell>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}