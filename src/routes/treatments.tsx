
import { createFileRoute } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  ClipboardList,
  Filter,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import NewTreatmentPlanModal from "@/components/treatments/NewTreatmentPlanModal";
import api from "@/lib/api";

export const Route = createFileRoute("/treatments")({
  head: () => ({
    meta: [
      {
        title: "Treatments — DentFlow",
      },
      {
        name: "description",
        content:
          "Treatment plans, procedures and patient progress tracking.",
      },
    ],
  }),

  component: TreatmentsPage,
});

/* ============================================================
   TYPES
============================================================ */

type TreatmentPlanStatus =
  | "planned"
  | "active"
  | "completed"
  | "cancelled";

type TreatmentPlanPriority =
  | "low"
  | "medium"
  | "high";

type Patient = {
  id: number;
  first_name: string;
  last_name: string;
};

type Treatment = {
  id: number;
  title: string;
  status: string;
  cost: string | number;
  tooth_number?: string | null;
};

type TreatmentProgress = {
  percentage: number;
  total: number;
  completed: number;
  in_progress: number;
  planned: number;
  cancelled: number;
};

type TreatmentFinancial = {
  total_cost: string | number;
  completed_cost: string | number;
  remaining_cost: string | number;
};

type TreatmentPlan = {
  id: number;
  clinic_id: number;
  patient_id: number;

  title: string;
  description?: string | null;

  status: TreatmentPlanStatus;
  priority: TreatmentPlanPriority;

  start_date?: string | null;
  expected_end_date?: string | null;

  patient?: Patient | null;

  treatments?: Treatment[];

  progress?: TreatmentProgress | null;

  financial?: TreatmentFinancial | null;
};

/* ============================================================
   ROUTE
============================================================ */

function TreatmentsPage() {
  const [plans, setPlans] = useState<TreatmentPlan[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);

  const [planModalOpen, setPlanModalOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<"all" | TreatmentPlanStatus>("all");

  const [view, setView] =
    useState<"list" | "grid">("list");

  /* ============================================================
     FETCH DATA
  ============================================================ */

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        plansResponse,
        patientsResponse,
      ] = await Promise.all([
        api.get("/treatment-plans"),
        api.get("/patients"),
      ]);

      const rawPlans =
        plansResponse.data?.data ??
        plansResponse.data ??
        [];

      const rawPatients =
        patientsResponse.data?.data ??
        patientsResponse.data ??
        [];

      const nextPatients: Patient[] =
        Array.isArray(rawPatients)
          ? rawPatients
          : [];

      const nextPlans: TreatmentPlan[] =
        Array.isArray(rawPlans)
          ? rawPlans.map(
              (plan: TreatmentPlan) => {
                if (plan.patient) {
                  return plan;
                }

                const patient =
                  nextPatients.find(
                    (item) =>
                      item.id ===
                      plan.patient_id,
                  );

                return {
                  ...plan,
                  patient:
                    patient ?? null,
                };
              },
            )
          : [];

      setPatients(nextPatients);
      setPlans(nextPlans);
    } catch (error: unknown) {
      console.error(
        "Failed to load treatment plans:",
        error,
      );

      setError(
        getApiErrorMessage(error),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  /* ============================================================
     FILTERED PLANS
  ============================================================ */

  const filteredPlans = useMemo(() => {
    const value = search
      .trim()
      .toLowerCase();

    return plans.filter((plan) => {
      const patientName =
        getPatientName(plan.patient);

      const matchesSearch =
        !value ||
        patientName
          .toLowerCase()
          .includes(value) ||
        plan.title
          .toLowerCase()
          .includes(value) ||
        String(plan.patient_id).includes(
          value,
        );

      const matchesStatus =
        statusFilter === "all" ||
        plan.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    plans,
    search,
    statusFilter,
  ]);

  /* ============================================================
     KPI STATS
  ============================================================ */

  const stats = useMemo(() => {
    const activePlans =
      plans.filter(
        (plan) =>
          plan.status === "active",
      ).length;

    const completedPlans =
      plans.filter(
        (plan) =>
          plan.status === "completed",
      ).length;

    const totalProcedures =
      plans.reduce(
        (total, plan) =>
          total +
          (plan.progress?.total ??
            plan.treatments?.length ??
            0),
        0,
      );

    const completedProcedures =
      plans.reduce(
        (total, plan) =>
          total +
          (plan.progress?.completed ??
            countProcedures(
              plan,
              "completed",
            )),
        0,
      );

    const inProgressProcedures =
      plans.reduce(
        (total, plan) =>
          total +
          (plan.progress?.in_progress ??
            countProcedures(
              plan,
              "in_progress",
            )),
        0,
      );

    const plannedProcedures =
      plans.reduce(
        (total, plan) =>
          total +
          (plan.progress?.planned ??
            countProcedures(
              plan,
              "planned",
            )),
        0,
      );

    const cancelledProcedures =
      plans.reduce(
        (total, plan) =>
          total +
          (plan.progress?.cancelled ??
            countProcedures(
              plan,
              "cancelled",
            )),
        0,
      );

    const completionRate =
      totalProcedures > 0
        ? Math.round(
            (completedProcedures /
              totalProcedures) *
              100,
          )
        : 0;

    return {
      activePlans,
      completedPlans,
      totalProcedures,
      completedProcedures,
      inProgressProcedures,
      plannedProcedures,
      cancelledProcedures,
      completionRate,
    };
  }, [plans]);

  /* ============================================================
     KPI CARDS
  ============================================================ */

  const kpis = [
    {
      label: "Active Plans",
      value: stats.activePlans,
      description:
        "Currently being managed",
      icon: ClipboardList,
      iconClass:
        "bg-primary/10 text-primary",
      accent:
        "via-primary/40",
      mini: "plans",
    },

    {
      label: "In Progress",
      value:
        stats.inProgressProcedures,
      description:
        "Procedures underway",
      icon: Clock3,
      iconClass:
        "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      accent:
        "via-violet-500/40",
      mini: "procedures",
    },

    {
      label: "Planned",
      value:
        stats.plannedProcedures,
      description:
        "Waiting to begin",
      icon: TrendingUp,
      iconClass:
        "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      accent:
        "via-amber-500/40",
      mini: "procedures",
    },

    {
      label: "Completed",
      value:
        stats.completedProcedures,
      description:
        `${stats.completionRate}% completion rate`,
      icon: CheckCircle2,
      iconClass:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      accent:
        "via-emerald-500/40",
      mini: "procedures",
    },
  ];

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <AppShell>
      <div className="space-y-7 pb-8">

        {/* ======================================================
            HEADER
        ====================================================== */}

        <PageHeader
          title="Treatments"
          description="Manage treatment plans, procedures and patient progress."
          actions={
            <button
              type="button"
              onClick={() =>
                setPlanModalOpen(true)
              }
              className="
                group
                inline-flex
                h-11
                items-center
                gap-2
                rounded-xl
                bg-primary
                px-4
                text-sm
                font-semibold
                text-primary-foreground
                shadow-lg
                shadow-primary/20
                transition-all
                duration-200
                hover:-translate-y-0.5
                hover:bg-primary/90
                hover:shadow-xl
                hover:shadow-primary/25
                active:translate-y-0
              "
            >
              <Plus
                className="
                  h-4
                  w-4
                  transition-transform
                  duration-200
                  group-hover:rotate-90
                "
              />

              New Treatment Plan
            </button>
          }
        />

        {/* ======================================================
            KPI GRID
        ====================================================== */}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi, index) => {
            const Icon = kpi.icon;

            return (
              <div
                key={kpi.label}
                className="
                  group
                  relative
                  overflow-hidden
                  rounded-2xl
                  border
                  border-border/80
                  bg-card
                  p-5
                  shadow-soft
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:shadow-card
                "
              >
                {/* Soft glow */}

                <div
                  className="
                    pointer-events-none
                    absolute
                    -right-12
                    -top-12
                    h-32
                    w-32
                    rounded-full
                    bg-primary/5
                    blur-3xl
                    transition-all
                    duration-500
                    group-hover:scale-110
                    group-hover:bg-primary/10
                  "
                />

                {/* Top */}

                <div className="relative flex items-center justify-between">
                  <p className="text-sm font-medium text-muted-foreground">
                    {kpi.label}
                  </p>

                  <div
                    className={`
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      ${kpi.iconClass}
                    `}
                  >
                    <Icon
                      className="h-[18px] w-[18px]"
                      strokeWidth={2}
                    />
                  </div>
                </div>

                {/* Main value */}

                <div className="relative mt-6 flex items-baseline gap-2">
                  <p
                    className="
                      text-[32px]
                      font-bold
                      leading-none
                      tracking-tight
                      text-foreground
                    "
                  >
                    {kpi.value}
                  </p>

                  <span className="text-[11px] font-medium text-muted-foreground">
                    {kpi.mini}
                  </span>
                </div>

                {/* Description */}

                <p className="relative mt-3 text-xs text-muted-foreground">
                  {kpi.description}
                </p>

                {/* Bottom accent */}

                <div
                  className={`
                    absolute
                    bottom-0
                    left-0
                    right-0
                    h-px
                    bg-gradient-to-r
                    from-transparent
                    ${kpi.accent}
                    to-transparent
                    opacity-0
                    transition-opacity
                    duration-300
                    group-hover:opacity-100
                  `}
                />
              </div>
            );
          })}
        </section>

        {/* ======================================================
            OVERVIEW BAR
        ====================================================== */}

        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
            border
            border-primary/10
            bg-gradient-to-r
            from-primary/[0.07]
            via-card
            to-card
            px-5
            py-4
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -right-12
              -top-16
              h-32
              w-32
              rounded-full
              bg-primary/10
              blur-3xl
            "
          />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-primary/10
                  text-primary
                "
              >
                <Sparkles className="h-[18px] w-[18px]" />
              </div>

              <div>
                <p className="text-sm font-semibold">
                  Treatment overview
                </p>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  {plans.length}{" "}
                  {plans.length === 1
                    ? "plan"
                    : "plans"}{" "}
                  across{" "}
                  {patients.length}{" "}
                  {patients.length === 1
                    ? "patient"
                    : "patients"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 text-xs">
              <div>
                <p className="text-muted-foreground">
                  Procedures
                </p>

                <p className="mt-0.5 font-semibold">
                  {stats.totalProcedures}
                </p>
              </div>

              <div className="h-7 w-px bg-border" />

              <div>
                <p className="text-muted-foreground">
                  Completion
                </p>

                <p className="mt-0.5 font-semibold">
                  {stats.completionRate}%
                </p>
              </div>

              <div className="h-7 w-px bg-border" />

              <div>
                <p className="text-muted-foreground">
                  Completed plans
                </p>

                <p className="mt-0.5 font-semibold">
                  {stats.completedPlans}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================
            TOOLBAR
        ====================================================== */}

        <section
          className="
            rounded-2xl
            border
            border-border
            bg-card
            p-3
            shadow-sm
          "
        >
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">

            {/* Search */}

            <div className="relative min-w-0 flex-1">
              <Search
                className="
                  pointer-events-none
                  absolute
                  left-3.5
                  top-1/2
                  h-4
                  w-4
                  -translate-y-1/2
                  text-muted-foreground
                "
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value,
                  )
                }
                placeholder="Search patients, treatment plans..."
                className="
                  h-10
                  w-full
                  rounded-xl
                  border
                  border-transparent
                  bg-muted/50
                  pl-10
                  pr-4
                  text-sm
                  outline-none
                  transition
                  placeholder:text-muted-foreground
                  focus:border-primary/30
                  focus:bg-background
                  focus:ring-4
                  focus:ring-primary/5
                "
              />
            </div>

            {/* Patients */}

            <FilterButton
              label={`${patients.length} ${
                patients.length === 1
                  ? "Patient"
                  : "Patients"
              }`}
              icon={
                <Users className="h-4 w-4" />
              }
            />

            {/* Status */}

            <StatusFilter
              value={statusFilter}
              onChange={setStatusFilter}
            />

            {/* Date */}

            <FilterButton
              label="Date Range"
              icon={
                <CalendarDays className="h-4 w-4" />
              }
            />

            {/* More */}

            <button
              type="button"
              aria-label="More filters"
              className="
                inline-flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-border
                bg-background
                text-muted-foreground
                transition-all
                hover:border-primary/20
                hover:bg-primary/5
                hover:text-primary
              "
            >
              <Filter className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div
            role="alert"
            className="
              flex
              items-center
              gap-3
              rounded-2xl
              border
              border-red-200
              bg-red-50
              px-4
              py-3
              text-sm
              text-red-600
              dark:border-red-900/40
              dark:bg-red-950/20
              dark:text-red-400
            "
          >
            <div className="h-2 w-2 rounded-full bg-current" />

            {error}
          </div>
        )}

        {/* ======================================================
            PLANS CONTAINER
        ====================================================== */}

        <section
          className="
            overflow-hidden
            rounded-2xl
            border
            border-border
            bg-card
            shadow-sm
          "
        >
          {/* Header */}

          <div
            className="
              flex
              flex-col
              gap-4
              border-b
              border-border
              px-5
              py-4
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold">
                  Treatment Plans
                </h2>

                <span
                  className="
                    rounded-full
                    bg-muted
                    px-2
                    py-0.5
                    text-[11px]
                    font-medium
                    text-muted-foreground
                  "
                >
                  {filteredPlans.length}
                </span>
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                Active and completed patient treatment plans.
              </p>
            </div>

            {/* View switcher */}

            <div
              className="
                inline-flex
                w-fit
                items-center
                rounded-xl
                border
                border-border
                bg-muted/40
                p-1
              "
            >
              <button
                type="button"
                onClick={() =>
                  setView("list")
                }
                className={`
                  rounded-lg
                  px-3
                  py-1.5
                  text-xs
                  font-semibold
                  transition
                  ${
                    view === "list"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }
                `}
              >
                List
              </button>

              <button
                type="button"
                onClick={() =>
                  setView("grid")
                }
                className={`
                  rounded-lg
                  px-3
                  py-1.5
                  text-xs
                  font-semibold
                  transition
                  ${
                    view === "grid"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }
                `}
              >
                Grid
              </button>
            </div>
          </div>

          {/* Loading */}

          {loading && (
            <div className="space-y-3 p-5">
              <TreatmentSkeleton />
              <TreatmentSkeleton />
              <TreatmentSkeleton />
            </div>
          )}

          {/* Empty */}

          {!loading &&
            filteredPlans.length === 0 && (
              <EmptyState
                search={Boolean(search)}
                onCreate={() =>
                  setPlanModalOpen(true)
                }
              />
            )}

          {/* List */}

          {!loading &&
            filteredPlans.length > 0 &&
            view === "list" && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <thead>
                    <tr
                      className="
                        border-b
                        border-border
                        bg-muted/20
                        text-[11px]
                        uppercase
                        tracking-wide
                        text-muted-foreground
                      "
                    >
                      <th className="px-5 py-3.5 text-left font-semibold">
                        Patient
                      </th>

                      <th className="px-4 py-3.5 text-left font-semibold">
                        Plan
                      </th>

                      <th className="px-4 py-3.5 text-left font-semibold">
                        Progress
                      </th>

                      <th className="px-4 py-3.5 text-left font-semibold">
                        Procedures
                      </th>

                      <th className="px-4 py-3.5 text-left font-semibold">
                        Timeline
                      </th>

                      <th className="px-4 py-3.5 text-left font-semibold">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPlans.map(
                      (plan) => (
                        <TreatmentPlanRow
                          key={plan.id}
                          plan={plan}
                        />
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            )}

          {/* Grid */}

          {!loading &&
            filteredPlans.length > 0 &&
            view === "grid" && (
              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredPlans.map(
                  (plan) => (
                    <TreatmentPlanGridCard
                      key={plan.id}
                      plan={plan}
                    />
                  ),
                )}
              </div>
            )}
        </section>
      </div>

      {/* ======================================================
          MODAL
      ====================================================== */}

      <NewTreatmentPlanModal
        open={planModalOpen}
        onClose={() =>
          setPlanModalOpen(false)
        }
        patients={patients}
        onSuccess={async () => {
          setPlanModalOpen(false);
          await fetchData();
        }}
      />
    </AppShell>
  );
}

/* ============================================================
   TREATMENT PLAN ROW
============================================================ */

function TreatmentPlanRow({
  plan,
}: {
  plan: TreatmentPlan;
}) {
  const patientName =
    getPatientName(plan.patient) ||
    "Unknown Patient";

  const progress = clampProgress(
    plan.progress?.percentage ?? 0,
  );

  const completed =
    plan.progress?.completed ??
    countProcedures(
      plan,
      "completed",
    );

  const total =
    plan.progress?.total ??
    plan.treatments?.length ??
    0;

  const openPlan = () => {
    window.location.href =
      `/treatments/${plan.id}`;
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTableRowElement>,
  ) => {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      openPlan();
    }
  };

  return (
    <tr
      tabIndex={0}
      role="button"
      onClick={openPlan}
      onKeyDown={handleKeyDown}
      aria-label={`Open treatment plan ${plan.title}`}
      className="
        group
        cursor-pointer
        border-b
        border-border/70
        outline-none
        transition-all
        duration-200
        hover:bg-primary/[0.025]
        focus:bg-primary/[0.035]
        focus:ring-2
        focus:ring-inset
        focus:ring-primary/20
      "
    >
      {/* Patient */}

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <PatientAvatar
            firstName={
              plan.patient?.first_name
            }
            lastName={
              plan.patient?.last_name
            }
          />

          <div className="min-w-0">
            <p className="truncate font-semibold">
              {patientName}
            </p>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Patient #{plan.patient_id}
            </p>
          </div>
        </div>
      </td>

      {/* Plan */}

      <td className="max-w-[220px] px-4 py-4">
        <p className="truncate font-semibold">
          {plan.title}
        </p>

        <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5" />

          {formatDate(
            plan.start_date,
          )}
        </div>
      </td>

      {/* Progress */}

      <td className="px-4 py-4">
        <div className="w-[145px]">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Progress
            </span>

            <span className="text-xs font-bold">
              {progress}%
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="
                h-full
                rounded-full
                bg-gradient-to-r
                from-primary
                to-primary/60
                transition-all
                duration-500
              "
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>
      </td>

      {/* Procedures */}

      <td className="px-4 py-4">
        <div>
          <p className="font-semibold">
            {completed}

            <span className="font-normal text-muted-foreground">
              {" "}
              / {total}
            </span>
          </p>

          <p className="mt-0.5 text-xs text-muted-foreground">
            completed
          </p>
        </div>
      </td>

      {/* Timeline */}

      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
          </div>

          <div>
            <p className="font-medium">
              {formatDate(
                plan.expected_end_date,
              )}
            </p>

            <p className="text-xs text-muted-foreground">
              Expected completion
            </p>
          </div>
        </div>
      </td>

      {/* Status */}

      <td className="px-4 py-4">
        <StatusBadge
          status={plan.status}
        />
      </td>
    </tr>
  );
}

/* ============================================================
   GRID CARD
============================================================ */

function TreatmentPlanGridCard({
  plan,
}: {
  plan: TreatmentPlan;
}) {
  const patientName =
    getPatientName(plan.patient) ||
    "Unknown Patient";

  const progress = clampProgress(
    plan.progress?.percentage ?? 0,
  );

  const completed =
    plan.progress?.completed ??
    countProcedures(
      plan,
      "completed",
    );

  const total =
    plan.progress?.total ??
    plan.treatments?.length ??
    0;

  const totalCost = toNumber(
    plan.financial?.total_cost,
  );

  const remainingCost = toNumber(
    plan.financial?.remaining_cost,
  );

  const openPlan = () => {
    window.location.href =
      `/treatments/${plan.id}`;
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      openPlan();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={openPlan}
      onKeyDown={handleKeyDown}
      aria-label={`Open treatment plan ${plan.title}`}
      className="
        group
        relative
        cursor-pointer
        overflow-hidden
        rounded-2xl
        border
        border-border
        bg-background
        p-5
        outline-none
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-primary/20
        hover:shadow-xl
        focus:border-primary/30
        focus:ring-2
        focus:ring-primary/20
      "
    >
      {/* Glow */}

      <div
        className="
          pointer-events-none
          absolute
          -right-10
          -top-10
          h-28
          w-28
          rounded-full
          bg-primary/5
          blur-3xl
          transition
          group-hover:bg-primary/10
        "
      />

      {/* Patient */}

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <PatientAvatar
            firstName={
              plan.patient?.first_name
            }
            lastName={
              plan.patient?.last_name
            }
            size="lg"
          />

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {patientName}
            </p>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Patient #{plan.patient_id}
            </p>
          </div>
        </div>

        <StatusBadge
          status={plan.status}
        />
      </div>

      {/* Title */}

      <div className="relative mt-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold tracking-tight">
            {plan.title}
          </h3>

          <PriorityBadge
            priority={plan.priority}
          />
        </div>

        {plan.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
            {plan.description}
          </p>
        )}
      </div>

      {/* Progress */}

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Treatment progress
          </span>

          <span className="text-sm font-bold">
            {progress}%
          </span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="
              h-full
              rounded-full
              bg-gradient-to-r
              from-primary
              to-primary/60
              transition-all
              duration-700
            "
            style={{
              width: `${progress}%`,
            }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {completed} completed
          </span>

          <span>
            {total} total
          </span>
        </div>
      </div>

      {/* Financial */}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <MetricBox
          label="Total"
          value={formatMoney(totalCost)}
        />

        <MetricBox
          label="Remaining"
          value={formatMoney(
            remainingCost,
          )}
        />
      </div>

      {/* Footer */}

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <div>
          <p className="text-[11px] text-muted-foreground">
            Expected completion
          </p>

          <p className="mt-1 text-xs font-semibold">
            {formatDate(
              plan.expected_end_date,
            )}
          </p>
        </div>

        <div
          className="
            inline-flex
            items-center
            gap-1
            rounded-xl
            bg-primary/10
            px-3
            py-2
            text-xs
            font-semibold
            text-primary
            transition-all
            group-hover:bg-primary
            group-hover:text-primary-foreground
          "
        >
          Open

          <ChevronRight
            className="
              h-3.5
              w-3.5
              transition-transform
              group-hover:translate-x-0.5
            "
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status: TreatmentPlanStatus;
}) {
  const config: Record<
    TreatmentPlanStatus,
    {
      label: string;
      className: string;
    }
  > = {
    planned: {
      label: "Planned",
      className:
        "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },

    active: {
      label: "Active",
      className:
        "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },

    completed: {
      label: "Completed",
      className:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },

    cancelled: {
      label: "Cancelled",
      className:
        "bg-red-500/10 text-red-600 dark:text-red-400",
    },
  };

  const item =
    config[status] ??
    config.planned;

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1.5
        whitespace-nowrap
        rounded-full
        px-2.5
        py-1
        text-[11px]
        font-semibold
        ${item.className}
      `}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {item.label}
    </span>
  );
}

/* ============================================================
   PRIORITY BADGE
============================================================ */

function PriorityBadge({
  priority,
}: {
  priority: TreatmentPlanPriority;
}) {
  const config: Record<
    TreatmentPlanPriority,
    {
      label: string;
      className: string;
    }
  > = {
    low: {
      label: "Low",
      className:
        "bg-slate-500/10 text-slate-500",
    },

    medium: {
      label: "Medium",
      className:
        "bg-blue-500/10 text-blue-500",
    },

    high: {
      label: "High",
      className:
        "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    },
  };

  const item =
    config[priority] ??
    config.medium;

  return (
    <span
      className={`
        shrink-0
        rounded-full
        px-2
        py-1
        text-[10px]
        font-semibold
        ${item.className}
      `}
    >
      {item.label}
    </span>
  );
}

/* ============================================================
   FILTER BUTTON
============================================================ */

function FilterButton({
  label,
  icon,
}: {
  label: string;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      className="
        inline-flex
        h-10
        shrink-0
        items-center
        gap-2
        rounded-xl
        border
        border-border
        bg-background
        px-3.5
        text-sm
        text-muted-foreground
        transition-all
        hover:border-primary/20
        hover:bg-primary/5
        hover:text-foreground
      "
    >
      {icon}

      <span>{label}</span>

      <ChevronDown className="ml-1 h-3.5 w-3.5" />
    </button>
  );
}

/* ============================================================
   STATUS FILTER
============================================================ */

function StatusFilter({
  value,
  onChange,
}: {
  value:
    | "all"
    | TreatmentPlanStatus;

  onChange: (
    value:
      | "all"
      | TreatmentPlanStatus,
  ) => void;
}) {
  return (
    <div className="relative shrink-0">
      <select
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value as
              | "all"
              | TreatmentPlanStatus,
          )
        }
        className="
          h-10
          appearance-none
          rounded-xl
          border
          border-border
          bg-background
          pl-3.5
          pr-9
          text-sm
          text-muted-foreground
          outline-none
          transition
          focus:border-primary
          focus:ring-4
          focus:ring-primary/5
        "
      >
        <option value="all">
          All Status
        </option>

        <option value="planned">
          Planned
        </option>

        <option value="active">
          Active
        </option>

        <option value="completed">
          Completed
        </option>

        <option value="cancelled">
          Cancelled
        </option>
      </select>

      <ChevronDown
        className="
          pointer-events-none
          absolute
          right-3
          top-1/2
          h-3.5
          w-3.5
          -translate-y-1/2
          text-muted-foreground
        "
      />
    </div>
  );
}

/* ============================================================
   PATIENT AVATAR
============================================================ */

function PatientAvatar({
  firstName,
  lastName,
  size = "md",
}: {
  firstName?: string | null;
  lastName?: string | null;
  size?: "md" | "lg";
}) {
  return (
    <div
      className={`
        flex
        shrink-0
        items-center
        justify-center
        rounded-xl
        bg-gradient-to-br
        from-primary/20
        to-primary/5
        font-bold
        text-primary
        ring-1
        ring-primary/10
        ${
          size === "lg"
            ? "h-10 w-10 text-xs"
            : "h-9 w-9 text-[11px]"
        }
      `}
    >
      {getInitials(
        firstName,
        lastName,
      )}
    </div>
  );
}

/* ============================================================
   METRIC BOX
============================================================ */

function MetricBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        rounded-xl
        border
        border-border
        bg-card
        p-3
      "
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="mt-1.5 text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  search,
  onCreate,
}: {
  search: boolean;
  onCreate: () => void;
}) {
  return (
    <div className="flex min-h-[340px] flex-col items-center justify-center px-6 py-12 text-center">
      <div
        className="
          flex
          h-14
          w-14
          items-center
          justify-center
          rounded-2xl
          bg-primary/10
          text-primary
          shadow-sm
        "
      >
        <ClipboardList className="h-6 w-6" />
      </div>

      <h3 className="mt-5 text-base font-bold">
        {search
          ? "No treatment plans found"
          : "No treatment plans yet"}
      </h3>

      <p className="mt-1.5 max-w-sm text-xs leading-5 text-muted-foreground">
        {search
          ? "Try another search term or change your filters."
          : "Create your first treatment plan to start managing patient procedures and progress."}
      </p>

      {!search && (
        <button
          type="button"
          onClick={onCreate}
          className="
            mt-5
            inline-flex
            h-10
            items-center
            gap-2
            rounded-xl
            bg-primary
            px-4
            text-xs
            font-semibold
            text-primary-foreground
            shadow-lg
            shadow-primary/20
            transition
            hover:bg-primary/90
          "
        >
          <Plus className="h-4 w-4" />

          Create Treatment Plan
        </button>
      )}
    </div>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function TreatmentSkeleton() {
  return (
    <div
      className="
        animate-pulse
        rounded-2xl
        border
        border-border
        p-5
      "
    >
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-muted" />

        <div className="space-y-2">
          <div className="h-3 w-32 rounded bg-muted" />

          <div className="h-2.5 w-20 rounded bg-muted" />
        </div>
      </div>

      <div className="mt-5 h-3 w-48 rounded bg-muted" />

      <div className="mt-5 h-2 w-full rounded-full bg-muted" />

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="h-14 rounded-xl bg-muted" />

        <div className="h-14 rounded-xl bg-muted" />
      </div>
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function getPatientName(
  patient?: Patient | null,
): string {
  if (!patient) {
    return "";
  }

  return `${patient.first_name ?? ""} ${
    patient.last_name ?? ""
  }`.trim();
}

function getInitials(
  firstName?: string | null,
  lastName?: string | null,
): string {
  const first =
    firstName?.trim().charAt(0) ?? "";

  const last =
    lastName?.trim().charAt(0) ?? "";

  return (
    `${first}${last}`.toUpperCase() ||
    "PT"
  );
}

function countProcedures(
  plan: TreatmentPlan,
  status: string,
): number {
  if (
    !Array.isArray(plan.treatments)
  ) {
    return 0;
  }

  return plan.treatments.filter(
    (treatment) =>
      String(
        treatment.status,
      ).toLowerCase() ===
      status.toLowerCase(),
  ).length;
}

function formatDate(
  value?: string | null,
): string {
  if (!value) {
    return "Not set";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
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
  value: number,
): string {
  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency: "MAD",
      maximumFractionDigits: 2,
    },
  ).format(value);
}

function toNumber(
  value?:
    | string
    | number
    | null,
): number {
  const number = Number(
    value ?? 0,
  );

  return Number.isFinite(number)
    ? number
    : 0;
}

function clampProgress(
  value: number,
): number {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.min(
    Math.max(number, 0),
    100,
  );
}

function getApiErrorMessage(
  error: unknown,
): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: unknown;
          };
        };
      }
    ).response;

    const message =
      response?.data?.message;

    if (
      typeof message === "string" &&
      message.trim()
    ) {
      return message;
    }
  }

  if (
    error instanceof Error &&
    error.message
  ) {
    return error.message;
  }

  return "Failed to load treatment plans.";
}
