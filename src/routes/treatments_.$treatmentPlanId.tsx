
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Edit3,
  Flag,
  MoreHorizontal,
  Plus,
  ReceiptText,
  Stethoscope,
  UserRound,
  Wallet,
} from "lucide-react";
import { motion, type Variants } from "framer-motion";
import {
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";

import { AppShell } from "@/components/dental/AppShell";
import AddTreatmentModal from "@/components/treatments/AddTreatmentModal";
import api from "@/lib/api";

export const Route = createFileRoute(
  "/treatments_/$treatmentPlanId",
)({
  component: TreatmentPlanPage,
});

/* ============================================================
   TYPES
============================================================ */

type Treatment = {
  id: number;
  title: string;
  description?: string | null;
  status: string;
  cost: string | number;
  tooth_number?: string | null;
};

type Patient = {
  id: number;
  first_name: string;
  last_name: string;
  full_name?: string | null;
};

type TreatmentPlan = {
  id: number;
  title: string;
  description?: string | null;
  status: string;
  priority?: string | null;
  start_date?: string | null;
  expected_end_date?: string | null;

  patient?: Patient | null;

  treatments?: Treatment[];

  progress?: {
    percentage: number;
    total: number;
    completed: number;
    in_progress: number;
    planned: number;
    cancelled: number;
  } | null;

  financial?: {
    total_cost: string | number;
    completed_cost: string | number;
    remaining_cost: string | number;
  } | null;
};

/* ============================================================
   ANIMATIONS
============================================================ */

const pageVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

/* ============================================================
   PAGE
============================================================ */

function TreatmentPlanPage() {
  const { treatmentPlanId } = Route.useParams();

  const [plan, setPlan] = useState<TreatmentPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addProcedureOpen, setAddProcedureOpen] = useState(false);

  /* ============================================================
     LOAD PLAN
  ============================================================ */

  const loadPlan = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/treatment-plans/${treatmentPlanId}`,
      );

      const data =
        response.data?.data ?? response.data;

      setPlan(data);
    } catch (err: any) {
      console.error("Treatment plan error:", err);
      console.error(
        "Treatment plan response:",
        err?.response?.data,
      );

      setError(
        err?.response?.data?.message ||
          "Failed to load treatment plan.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPlan();
  }, [treatmentPlanId]);

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return <TreatmentPlanSkeleton />;
  }

  /* ============================================================
     ERROR
  ============================================================ */

  if (error) {
    return (
      <AppShell>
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
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  /* ============================================================
     NOT FOUND
  ============================================================ */

  if (!plan) {
    return (
      <AppShell>
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1500px] rounded-[28px] border border-border bg-card p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Stethoscope className="h-6 w-6" />
            </div>

            <h1 className="mt-5 text-xl font-bold">
              Treatment plan not found
            </h1>

            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              No treatment plan was returned for ID{" "}
              {treatmentPlanId}.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  /* ============================================================
     DATA
  ============================================================ */

  const patientName =
    plan.patient?.full_name ||
    `${plan.patient?.first_name ?? ""} ${
      plan.patient?.last_name ?? ""
    }`.trim() ||
    "Unknown Patient";

  const treatments = plan.treatments ?? [];

  const progress = clamp(
    Number(plan.progress?.percentage ?? 0),
    0,
    100,
  );

  const totalCost = Number(
    plan.financial?.total_cost ?? 0,
  );

  const completedCost = Number(
    plan.financial?.completed_cost ?? 0,
  );

  const remainingCost = Number(
    plan.financial?.remaining_cost ?? 0,
  );

  const financialProgress =
    totalCost > 0
      ? clamp(
          (completedCost / totalCost) * 100,
          0,
          100,
        )
      : 0;

  const completedCount =
    plan.progress?.completed ?? 0;

  const inProgressCount =
    plan.progress?.in_progress ?? 0;

  const plannedCount =
    plan.progress?.planned ?? 0;

  const cancelledCount =
    plan.progress?.cancelled ?? 0;

  const totalProcedures =
    plan.progress?.total ?? treatments.length;

  /* ============================================================
     RETURN
  ============================================================ */

  return (
    <AppShell>
      <motion.div
        initial="hidden"
        animate="show"
        variants={pageVariants}
        className="min-h-full bg-background"
      >
        <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-6 lg:p-8">

          {/* ==================================================
              TOP BAR
          ================================================== */}

          <div className="flex items-center justify-between">
            <Link
              to="/treatments"
              className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card shadow-sm transition-all duration-300 group-hover:-translate-x-0.5 group-hover:border-primary/30 group-hover:bg-primary/5">
                <ArrowLeft className="h-4 w-4" />
              </span>

              <span className="hidden sm:block">
                Treatment Plans
              </span>
            </Link>

            <button
              type="button"
              aria-label="More options"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition-all duration-300 hover:border-primary/30 hover:bg-primary/5 hover:text-foreground"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* ==================================================
              PREMIUM HERO
          ================================================== */}

          <motion.section
            variants={itemVariants}
            className="relative overflow-hidden rounded-[30px] border border-border bg-card shadow-sm"
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.07] via-transparent to-transparent" />

            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

            <div className="relative p-5 sm:p-7 lg:p-8">

              <div className="flex flex-col gap-7 xl:flex-row xl:items-center xl:justify-between">

                {/* LEFT */}

                <div className="min-w-0">

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-xl bg-muted px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                      Plan #{plan.id}
                    </span>

                    <StatusBadge status={plan.status} />

                    {plan.priority && (
                      <PriorityBadge
                        priority={plan.priority}
                      />
                    )}
                  </div>

                  <h1 className="mt-4 max-w-3xl text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-[34px]">
                    {plan.title}
                  </h1>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">

                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <UserRound className="h-4 w-4" />
                      </div>

                      <span className="text-sm font-semibold">
                        {patientName}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        #{plan.patient?.id ?? "—"}
                      </span>
                    </div>

                    {plan.description && (
                      <>
                        <span className="hidden text-muted-foreground sm:block">
                          •
                        </span>

                        <p className="max-w-xl truncate text-sm text-muted-foreground">
                          {plan.description}
                        </p>
                      </>
                    )}
                  </div>

                  {/* QUICK ACTIONS */}

                  <div className="mt-6 flex flex-wrap gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        setAddProcedureOpen(true)
                      }
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-md"
                    >
                      <Plus className="h-4 w-4" />
                      Add Procedure
                    </button>

                    <button
                      type="button"
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-4 text-sm font-semibold text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:bg-muted"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit Plan
                    </button>

                    <button
                      type="button"
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-4 text-sm font-semibold text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:bg-muted"
                    >
                      <CircleDollarSign className="h-4 w-4" />
                      Add Payment
                    </button>

                  </div>
                </div>

                {/* PROGRESS */}

                <div className="flex shrink-0 items-center gap-4 rounded-[22px] border border-border bg-background/80 p-4 shadow-sm backdrop-blur-md sm:min-w-[260px]">
                  <ProgressRing progress={progress} />

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Treatment progress
                    </p>

                    <p className="mt-1 text-2xl font-bold tracking-tight">
                      {Math.round(progress)}%
                    </p>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {completedCount} of{" "}
                      {totalProcedures} procedures completed
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </motion.section>

          {/* ==================================================
              PROCEDURES
          ================================================== */}

          <motion.section
            variants={itemVariants}
            className="overflow-hidden rounded-[30px] border border-border bg-card shadow-sm"
          >

            <div className="flex flex-col gap-4 border-b border-border p-5 sm:p-6 md:flex-row md:items-center md:justify-between">

              <div className="flex items-center gap-3">
                <IconBox
                  icon={Stethoscope}
                  className="bg-blue-500/10 text-blue-600 dark:text-blue-400"
                />

                <div>
                  <h2 className="font-semibold">
                    Procedures
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {totalProcedures} procedure
                    {totalProcedures === 1
                      ? ""
                      : "s"} in this treatment plan
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setAddProcedureOpen(true)
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 text-sm font-semibold text-primary transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/10 hover:shadow-sm"
              >
                <Plus className="h-4 w-4" />
                Add Procedure
              </button>

            </div>

            {treatments.length > 0 ? (
              <div className="divide-y divide-border">
                {treatments.map(
                  (treatment, index) => (
                    <TreatmentRow
                      key={treatment.id}
                      treatment={treatment}
                      index={index}
                    />
                  ),
                )}
              </div>
            ) : (
              <EmptyProcedures
                onAddProcedure={() =>
                  setAddProcedureOpen(true)
                }
              />
            )}

          </motion.section>

          {/* ==================================================
              SUMMARY CARDS
          ================================================== */}

          <div className="grid items-stretch gap-6 md:grid-cols-3">

            {/* FINANCIAL */}

            <PremiumCard
              icon={Wallet}
              iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400"
              title="Financial"
              description="Treatment plan value"
            >
              <div className="flex h-full flex-col">

                <div className="grid grid-cols-2 gap-4">

                  <MetricBlock
                    label="Total"
                    value={formatMoney(totalCost)}
                  />

                  <MetricBlock
                    label="Paid"
                    value={formatMoney(completedCost)}
                    valueClass="text-blue-600 dark:text-blue-400"
                  />

                </div>

                <div className="mt-6 rounded-2xl border border-blue-500/10 bg-blue-500/[0.04] p-4 dark:bg-blue-500/[0.07]">
                  <div className="flex items-end justify-between gap-4">

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Remaining
                      </p>

                      <p className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {formatMoney(remainingCost)}
                      </p>
                    </div>

                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      {Math.round(financialProgress)}%
                    </span>

                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-blue-500/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${financialProgress}%`,
                      }}
                      transition={{
                        duration: 0.8,
                        ease: "easeOut",
                      }}
                      className="h-full rounded-full bg-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="mt-auto flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/5 text-sm font-semibold text-blue-600 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-500/10 dark:text-blue-400"
                >
                  <ReceiptText className="h-4 w-4" />
                  View Financial Details
                </button>

              </div>
            </PremiumCard>

            {/* SCHEDULE */}

            <PremiumCard
              icon={CalendarDays}
              iconClassName="bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
              title="Schedule"
              description="Treatment timeline"
            >
              <div className="flex h-full flex-col">

                <div className="space-y-5">

                  <TimelineItem
                    label="Treatment started"
                    value={formatDate(
                      plan.start_date,
                    )}
                    icon={CalendarDays}
                  />

                  <TimelineDivider />

                  <TimelineItem
                    label="Expected completion"
                    value={formatDate(
                      plan.expected_end_date,
                    )}
                    icon={Flag}
                  />

                </div>

                <div className="mt-auto pt-6">

                  <div className="rounded-2xl border border-cyan-500/10 bg-cyan-500/[0.04] p-4 dark:bg-cyan-500/[0.07]">
                    <div className="flex items-start gap-3">

                      <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500" />

                      <div>
                        <p className="text-xs font-semibold">
                          Treatment timeline
                        </p>

                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Based on the current plan
                          dates and procedure progress.
                        </p>
                      </div>

                    </div>
                  </div>

                </div>
              </div>
            </PremiumCard>

            {/* STATUS */}

            <PremiumCard
              icon={Clock3}
              iconClassName="bg-violet-500/10 text-violet-600 dark:text-violet-400"
              title="Treatment Status"
              description="Current procedure breakdown"
            >
              <div className="flex h-full flex-col">

                <div className="space-y-2.5">

                  <StatusRow
                    label="Completed"
                    value={completedCount}
                    dotClass="bg-emerald-500"
                    icon={CheckCircle2}
                  />

                  <StatusRow
                    label="In progress"
                    value={inProgressCount}
                    dotClass="bg-blue-500"
                    icon={Clock3}
                  />

                  <StatusRow
                    label="Planned"
                    value={plannedCount}
                    dotClass="bg-violet-500"
                    icon={Flag}
                  />

                  {cancelledCount > 0 && (
                    <StatusRow
                      label="Cancelled"
                      value={cancelledCount}
                      dotClass="bg-red-500"
                      icon={MoreHorizontal}
                    />
                  )}

                </div>

                <div className="mt-auto pt-5">
                  <div className="flex items-center justify-between rounded-xl bg-violet-500/5 px-4 py-3 dark:bg-violet-500/10">
                    <span className="text-xs text-muted-foreground">
                      Total procedures
                    </span>

                    <span className="text-sm font-bold">
                      {totalProcedures}
                    </span>
                  </div>
                </div>

              </div>
            </PremiumCard>

          </div>

          {/* ==================================================
              TREATMENT TIMELINE
          ================================================== */}

          <motion.section
            variants={itemVariants}
            className="rounded-[30px] border border-border bg-card p-5 shadow-sm sm:p-6"
          >

            <div className="flex items-center gap-3">
              <IconBox
                icon={Clock3}
                className="bg-violet-500/10 text-violet-600 dark:text-violet-400"
              />

              <div>
                <h2 className="font-semibold">
                  Treatment Timeline
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Overview of the treatment plan
                </p>
              </div>
            </div>

            <div className="mt-7">

              <TimelineEvent
                active
                title="Treatment plan created"
                date={formatDate(plan.start_date)}
                description={`Treatment plan #${plan.id} was created for ${patientName}.`}
              />

              {treatments.length > 0 ? (
                treatments.slice(0, 4).map(
                  (treatment, index) => (
                    <TimelineEvent
                      key={treatment.id}
                      active={
                        treatment.status.toLowerCase() ===
                        "completed"
                      }
                      title={treatment.title}
                      date={
                        treatment.status
                          .toLowerCase() ===
                        "completed"
                          ? "Completed"
                          : formatDate(
                              plan.start_date,
                            )
                      }
                      description={
                        treatment.description ||
                        `Procedure for tooth ${
                          treatment.tooth_number ||
                          "—"
                        }.`
                      }
                      last={
                        index ===
                        Math.min(
                          treatments.length,
                          4,
                        ) -
                          1
                      }
                    />
                  ),
                )
              ) : (
                <p className="mt-6 text-sm text-muted-foreground">
                  No procedure activity yet.
                </p>
              )}

            </div>

          </motion.section>

        </div>
      </motion.div>

      {/* ========================================================
          ADD PROCEDURE MODAL
      ======================================================== */}

      <AddTreatmentModal
        open={addProcedureOpen}
        onClose={() =>
          setAddProcedureOpen(false)
        }
        patientId={plan.patient?.id ?? 0}
        treatmentPlanId={plan.id}
        patientName={patientName}
        planTitle={plan.title}
        onSuccess={() => {
          setAddProcedureOpen(false);
          void loadPlan();
        }}
      />
    </AppShell>
  );
}

/* ============================================================
   PREMIUM CARD
============================================================ */

function PremiumCard({
  icon: Icon,
  iconClassName,
  title,
  description,
  children,
}: {
  icon: ComponentType<{
    className?: string;
  }>;
  iconClassName: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <motion.section
      variants={itemVariants}
      whileHover={{ y: -2 }}
      transition={{
        duration: 0.25,
        ease: "easeOut",
      }}
      className="group flex min-h-[350px] flex-col rounded-[28px] border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="border-b border-border p-5 sm:p-6">
        <div className="flex items-center gap-3">

          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${iconClassName}`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>

          <div>
            <h2 className="font-semibold">
              {title}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {description}
            </p>
          </div>

        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {children}
      </div>
    </motion.section>
  );
}

/* ============================================================
   METRIC BLOCK
============================================================ */

function MetricBlock({
  label,
  value,
  valueClass = "",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">
        {label}
      </p>

      <p
        className={`mt-1 text-lg font-bold tracking-tight ${valueClass}`}
      >
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   ICON BOX
============================================================ */

function IconBox({
  icon: Icon,
  className,
}: {
  icon: ComponentType<{
    className?: string;
  }>;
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

/* ============================================================
   TREATMENT ROW
============================================================ */

function TreatmentRow({
  treatment,
  index,
}: {
  treatment: Treatment;
  index: number;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
        delay: index * 0.04,
        ease: "easeOut",
      }}
      className="group flex flex-col gap-5 p-5 transition-colors duration-300 hover:bg-muted/20 sm:p-6 lg:flex-row lg:items-center lg:justify-between"
    >

      <div className="flex min-w-0 gap-4">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border bg-muted/50 text-xs font-bold text-muted-foreground transition-all duration-300 group-hover:border-primary/20 group-hover:bg-primary/5 group-hover:text-primary">
          {String(index + 1).padStart(2, "0")}
        </div>

        <div className="min-w-0">

          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">
              {treatment.title}
            </h3>

            <TreatmentStatus
              status={treatment.status}
            />
          </div>

          {treatment.description && (
            <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
              {treatment.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">

            <span className="rounded-lg bg-muted px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground">
              Procedure #{treatment.id}
            </span>

            <span className="rounded-lg bg-blue-500/5 px-2.5 py-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
              Tooth {treatment.tooth_number || "—"}
            </span>

          </div>

        </div>
      </div>

      <div className="flex items-center justify-between gap-5 border-t border-border pt-4 lg:min-w-[200px] lg:justify-end lg:border-0 lg:pt-0">

        <div className="lg:text-right">
          <p className="text-[11px] text-muted-foreground">
            Procedure cost
          </p>

          <p className="mt-1 text-base font-bold">
            {formatMoney(treatment.cost)}
          </p>
        </div>

        <button
          type="button"
          aria-label={`More options for ${treatment.title}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all duration-300 hover:border-primary/20 hover:bg-muted hover:text-foreground lg:opacity-0 lg:group-hover:opacity-100"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>

      </div>
    </motion.div>
  );
}

/* ============================================================
   TREATMENT STATUS
============================================================ */

function TreatmentStatus({
  status,
}: {
  status: string;
}) {
  const normalized = status.toLowerCase();

  let styles =
    "bg-violet-500/10 text-violet-600 dark:text-violet-400";

  if (normalized === "completed") {
    styles =
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
  }

  if (
    normalized === "in_progress" ||
    normalized === "in progress"
  ) {
    styles =
      "bg-blue-500/10 text-blue-600 dark:text-blue-400";
  }

  if (normalized === "cancelled") {
    styles =
      "bg-red-500/10 text-red-600 dark:text-red-400";
  }

  return (
    <span
      className={`rounded-lg px-2 py-1 text-[10px] font-bold capitalize ${styles}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const normalized = status.toLowerCase();

  let styles =
    "border-border bg-muted text-muted-foreground";

  if (normalized === "active") {
    styles =
      "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400";
  }

  if (normalized === "completed") {
    styles =
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
  }

  if (normalized === "cancelled") {
    styles =
      "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[10px] font-bold capitalize ${styles}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {status.replaceAll("_", " ")}
    </span>
  );
}

/* ============================================================
   PRIORITY
============================================================ */

function PriorityBadge({
  priority,
}: {
  priority: string;
}) {
  const normalized = priority.toLowerCase();

  let styles =
    "border-border bg-muted text-muted-foreground";

  if (normalized === "high") {
    styles =
      "border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400";
  }

  if (normalized === "urgent") {
    styles =
      "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400";
  }

  return (
    <span
      className={`rounded-xl border px-2.5 py-1.5 text-[10px] font-bold capitalize ${styles}`}
    >
      {priority} priority
    </span>
  );
}

/* ============================================================
   PROGRESS RING
============================================================ */

function ProgressRing({
  progress,
}: {
  progress: number;
}) {
  const radius = 27;
  const circumference = 2 * Math.PI * radius;

  const offset =
    circumference -
    (progress / 100) * circumference;

  return (
    <div className="relative h-[74px] w-[74px] shrink-0">

      <svg
        className="h-full w-full -rotate-90"
        viewBox="0 0 64 64"
      >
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
          initial={{
            strokeDashoffset: circumference,
          }}
          animate={{
            strokeDashoffset: offset,
          }}
          transition={{
            duration: 0.9,
            ease: "easeOut",
          }}
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold">
          {Math.round(progress)}%
        </span>
      </div>

    </div>
  );
}

/* ============================================================
   TIMELINE ITEM
============================================================ */

function TimelineItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: ComponentType<{
    className?: string;
  }>;
}) {
  return (
    <div className="flex items-center gap-3">

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/15 bg-cyan-500/5 text-cyan-500 dark:bg-cyan-500/10">
        <Icon className="h-4 w-4" />
      </div>

      <div>
        <p className="text-xs text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 text-sm font-semibold">
          {value}
        </p>
      </div>

    </div>
  );
}

/* ============================================================
   TIMELINE DIVIDER
============================================================ */

function TimelineDivider() {
  return (
    <div className="ml-5 h-5 border-l border-dashed border-cyan-500/20" />
  );
}

/* ============================================================
   TIMELINE EVENT
============================================================ */

function TimelineEvent({
  active = false,
  title,
  date,
  description,
  last = false,
}: {
  active?: boolean;
  title: string;
  date: string;
  description: string;
  last?: boolean;
}) {
  return (
    <div className="flex gap-4">

      <div className="flex flex-col items-center">

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
            active
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-border bg-muted text-muted-foreground"
          }`}
        >
          {active ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Clock3 className="h-4 w-4" />
          )}
        </div>

        {!last && (
          <div className="mt-2 min-h-[55px] flex-1 border-l border-dashed border-border" />
        )}

      </div>

      <div className="pb-7">

        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold">
            {title}
          </h3>

          <span className="rounded-lg bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">
            {date}
          </span>
        </div>

        <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
          {description}
        </p>

      </div>
    </div>
  );
}

/* ============================================================
   STATUS ROW
============================================================ */

function StatusRow({
  label,
  value,
  dotClass,
  icon: Icon,
}: {
  label: string;
  value: number;
  dotClass: string;
  icon: ComponentType<{
    className?: string;
  }>;
}) {
  return (
    <div className="group flex items-center justify-between rounded-xl border border-border bg-background/60 px-3.5 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/15 hover:bg-muted/30">

      <div className="flex items-center gap-3">

        <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-muted">

          <span
            className={`absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${dotClass}`}
          />

          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        </div>

        <span className="text-sm text-muted-foreground">
          {label}
        </span>

      </div>

      <span className="text-sm font-bold">
        {value}
      </span>

    </div>
  );
}

/* ============================================================
   EMPTY
============================================================ */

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

      <h3 className="mt-4 font-semibold">
        No procedures yet
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        Add the procedures required for this
        treatment plan to start tracking the
        patient's progress.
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

/* ============================================================
   SKELETON
============================================================ */

function TreatmentPlanSkeleton() {
  return (
    <AppShell>
      <div className="space-y-6 p-4 sm:p-6 lg:p-8">

        <div className="mx-auto max-w-[1500px] space-y-6">

          <div className="flex justify-between">
            <div className="h-9 w-40 animate-pulse rounded-xl bg-muted" />

            <div className="h-9 w-9 animate-pulse rounded-xl bg-muted" />
          </div>

          <div className="h-[240px] animate-pulse rounded-[30px] bg-muted" />

          <div className="h-[420px] animate-pulse rounded-[30px] bg-muted" />

          <div className="grid gap-6 md:grid-cols-3">

            <div className="h-[350px] animate-pulse rounded-[28px] bg-muted" />

            <div className="h-[350px] animate-pulse rounded-[28px] bg-muted" />

            <div className="h-[350px] animate-pulse rounded-[28px] bg-muted" />

          </div>

          <div className="h-[280px] animate-pulse rounded-[30px] bg-muted" />

        </div>
      </div>
    </AppShell>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function clamp(
  value: number,
  min: number,
  max: number,
) {
  return Math.min(Math.max(value, min), max);
}

function formatDate(
  value?: string | null,
) {
  if (!value) {
    return "Not set";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return new Intl.DateTimeFormat(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
  ).format(date);
}

function formatMoney(
  value:
    | string
    | number
    | null
    | undefined,
) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "MAD 0.00";
  }

  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency: "MAD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount);
}
