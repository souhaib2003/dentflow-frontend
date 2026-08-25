import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  Clock3,
  CreditCard,
  Globe2,
  LockKeyhole,
  Mail,
  Moon,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import {
  getClinicSettings,
  updateClinicSettings,
} from "@/features/auth/api";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — DentFlow" },
      {
        name: "description",
        content:
          "Configure your DentFlow clinic, schedule, team, billing, notifications and AI preferences.",
      },
      {
        property: "og:title",
        content: "Settings — DentFlow",
      },
      {
        property: "og:description",
        content: "Configure your DentFlow workspace.",
      },
    ],
  }),
  component: SettingsPage,
});

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type TabId =
  | "general"
  | "schedule"
  | "billing"
  | "team"
  | "notifications"
  | "ai"
  | "security";

type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

type WorkingDay = {
  label: string;
  enabled: boolean;
  from: string;
  to: string;
};

type TeamMember = {
  id: number;
  name: string;
  email: string;
  role:
    | "Admin"
    | "Dentist"
    | "Assistant"
    | "Receptionist";
  active: boolean;
};

/* -------------------------------------------------------------------------- */
/* NAVIGATION                                                                 */
/* -------------------------------------------------------------------------- */

const tabs: {
  id: TabId;
  label: string;
  description: string;
  icon: typeof Building2;
}[] = [
  {
    id: "general",
    label: "General",
    description: "Clinic profile",
    icon: Building2,
  },
  {
    id: "schedule",
    label: "Schedule",
    description: "Working hours",
    icon: Clock3,
  },
  {
    id: "billing",
    label: "Billing",
    description: "Currency & invoices",
    icon: CreditCard,
  },
  {
    id: "team",
    label: "Team",
    description: "Users & roles",
    icon: Users,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Alerts & reminders",
    icon: Bell,
  },
  {
    id: "ai",
    label: "AI Assistant",
    description: "Clinical assistance",
    icon: Sparkles,
  },
  {
    id: "security",
    label: "Security",
    description: "Account protection",
    icon: ShieldCheck,
  },
];

/* -------------------------------------------------------------------------- */
/* DEFAULT WORKING HOURS                                                      */
/* -------------------------------------------------------------------------- */

const initialWorkingHours: Record<DayKey, WorkingDay> = {
  monday: {
    label: "Monday",
    enabled: true,
    from: "09:00",
    to: "19:00",
  },
  tuesday: {
    label: "Tuesday",
    enabled: true,
    from: "09:00",
    to: "19:00",
  },
  wednesday: {
    label: "Wednesday",
    enabled: true,
    from: "09:00",
    to: "19:00",
  },
  thursday: {
    label: "Thursday",
    enabled: true,
    from: "09:00",
    to: "19:00",
  },
  friday: {
    label: "Friday",
    enabled: true,
    from: "09:00",
    to: "19:00",
  },
  saturday: {
    label: "Saturday",
    enabled: true,
    from: "10:00",
    to: "14:00",
  },
  sunday: {
    label: "Sunday",
    enabled: false,
    from: "10:00",
    to: "14:00",
  },
};

/* -------------------------------------------------------------------------- */
/* DEMO TEAM                                                                  */
/* -------------------------------------------------------------------------- */

const initialTeam: TeamMember[] = [
  {
    id: 1,
    name: "Dr. Yassine Smaili",
    email: "yassine@smileclinic.ma",
    role: "Admin",
    active: true,
  },
  {
    id: 2,
    name: "Dr. Layla Bouziane",
    email: "layla@smileclinic.ma",
    role: "Dentist",
    active: true,
  },
  {
    id: 3,
    name: "Karim El Amrani",
    email: "karim@smileclinic.ma",
    role: "Receptionist",
    active: true,
  },
];

/* -------------------------------------------------------------------------- */
/* SMALL COMPONENTS                                                           */
/* -------------------------------------------------------------------------- */

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-all duration-200 ${
        checked
          ? "bg-primary shadow-[0_0_20px_rgba(0,150,255,0.22)]"
          : "bg-muted-foreground/20"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all duration-200 ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

function SelectField({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full appearance-none rounded-xl border border-border bg-background px-3 pr-10 text-sm font-medium outline-none transition focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
      >
        {children}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

function Field({
  label,
  hint,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-foreground">
          {label}
        </span>

        {hint && (
          <span className="text-[10px] text-muted-foreground">
            {hint}
          </span>
        )}
      </div>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
      />
    </label>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Building2;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Icon className="h-[18px] w-[18px]" />
      </div>

      <div>
        <h2 className="text-base font-semibold tracking-tight">
          {title}
        </h2>

        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

function SettingRow({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: typeof Bell;
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-4 py-4 transition-colors hover:bg-muted/30">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium">{title}</p>

          <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SETTINGS PAGE                                                              */
/* -------------------------------------------------------------------------- */

function SettingsPage() {
  const [activeTab, setActiveTab] =
    useState<TabId>("general");

  const [clinicName, setClinicName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");

  const [currency, setCurrency] = useState("MAD");
  const [timezone, setTimezone] =
    useState("Africa/Casablanca");

  const [appointmentDuration, setAppointmentDuration] =
    useState("30");

  const [workingHours, setWorkingHours] =
    useState<Record<DayKey, WorkingDay>>(
      initialWorkingHours,
    );

  const [team, setTeam] =
    useState<TeamMember[]>(initialTeam);

  const [notifications, setNotifications] =
    useState({
      appointmentReminder: true,
      emailReminder: true,
      smsReminder: false,
      paymentReceipt: true,
      treatmentReminder: true,
      missedAppointment: true,
    });

  const [ai, setAi] = useState({
    patientSummary: true,
    treatmentSuggestions: true,
    autoNotes: false,
    appointmentInsights: true,
    clinicalAssistant: true,
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
    sessionTimeout: true,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] =
    useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const activeTabInfo = useMemo(
    () =>
      tabs.find(
        (tab) => tab.id === activeTab,
      ),
    [activeTab],
  );

  const enabledDays = Object.values(
    workingHours,
  ).filter((day) => day.enabled).length;

  const activeTeamMembers = team.filter(
    (member) => member.active,
  ).length;

  /* ---------------------------------------------------------------------- */
  /* LOAD SETTINGS                                                          */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        setError(null);

        const response =
          await getClinicSettings();

        const clinic = response.clinic;

        setClinicName(clinic.name ?? "");
        setAddress(clinic.address ?? "");
        setPhone(clinic.phone ?? "");
        setEmail(clinic.email ?? "");

        setCurrency(
          clinic.currency ?? "MAD",
        );

        setTimezone(
          clinic.timezone ??
            "Africa/Casablanca",
        );

        setAppointmentDuration(
          String(
            clinic.appointment_duration ??
              30,
          ),
        );

        if (clinic.working_hours) {
          setWorkingHours((current) => {
            const updated: Record<
              DayKey,
              WorkingDay
            > = {
              ...current,
            };

            Object.entries(clinic.working_hours ?? {}).forEach(
  ([day, value]) => {
    if (day in updated) {
      updated[day as DayKey] = {
        ...updated[day as DayKey],
        ...(value as Partial<WorkingDay>),
      };
    }
  },
);

            return updated;
          });
        }
      } catch (err) {
        console.error(
          "Failed to load clinic settings:",
          err,
        );

        setError(
          "Unable to load clinic settings.",
        );
      } finally {
        setLoading(false);
      }
    };

    void loadSettings();
  }, []);

  /* ---------------------------------------------------------------------- */
  /* WORKING HOURS                                                          */
  /* ---------------------------------------------------------------------- */

  const updateDay = (
    day: DayKey,
    patch: Partial<WorkingDay>,
  ) => {
    setWorkingHours((current) => ({
      ...current,
      [day]: {
        ...current[day],
        ...patch,
      },
    }));
  };

  /* ---------------------------------------------------------------------- */
  /* TEAM                                                                    */
  /* ---------------------------------------------------------------------- */

  const toggleTeamMember = (id: number) => {
    setTeam((current) =>
      current.map((member) =>
        member.id === id
          ? {
              ...member,
              active: !member.active,
            }
          : member,
      ),
    );
  };

  /* ---------------------------------------------------------------------- */
  /* SAVE SETTINGS                                                           */
  /* ---------------------------------------------------------------------- */

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaved(false);
      setError(null);

      await updateClinicSettings({
        name: clinicName,
        address,
        phone,
        email,
        currency,
        timezone,
        appointment_duration:
          Number(appointmentDuration),
        working_hours: workingHours,
      });

      setSaved(true);

      window.setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (err) {
      console.error(
        "Failed to save clinic settings:",
        err,
      );

      setError(
        "Unable to save clinic settings.",
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------------- */
  /* LOADING                                                                 */
  /* ---------------------------------------------------------------------- */

  if (loading) {
    return (
      <AppShell>
        <PageHeader
          title="Settings"
          description="Configure your clinic and DentFlow workspace."
        />

        <div className="flex min-h-[500px] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />

            <p className="text-xs text-muted-foreground">
              Loading clinic settings...
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* PAGE                                                                     */
  /* ---------------------------------------------------------------------- */

  return (
    <AppShell>
      <PageHeader
        title="Settings"
        description="Configure your clinic and DentFlow workspace."
      />

      <div className="space-y-6">
        {error && (
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
            <p className="text-xs font-medium text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setError(null)}
              className="text-red-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* TOP SUMMARY                                                       */}
        {/* ---------------------------------------------------------------- */}

        <div className="relative overflow-hidden rounded-[28px] border border-border bg-card shadow-soft">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-sm">
                <Building2 className="h-6 w-6" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold tracking-tight">
                    {clinicName || "Your Clinic"}
                  </h2>

                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  {address ||
                    "No address configured"}{" "}
                  · {activeTeamMembers} team members
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-surface px-4 py-3">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                  Currency
                </p>

                <p className="mt-1 text-sm font-semibold">
                  {currency}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface px-4 py-3">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                  Open days
                </p>

                <p className="mt-1 text-sm font-semibold">
                  {enabledDays}/7
                </p>
              </div>

              <div className="col-span-2 rounded-xl border border-border bg-surface px-4 py-3 sm:col-span-1">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                  Timezone
                </p>

                <p className="mt-1 truncate text-sm font-semibold">
                  {timezone ===
                  "Africa/Casablanca"
                    ? "GMT+1"
                    : timezone}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* SETTINGS LAYOUT                                                   */}
        {/* ---------------------------------------------------------------- */}

        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[26px] border border-border bg-card p-2 shadow-soft">
            <div className="px-3 pb-3 pt-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Workspace
              </p>
            </div>

            <div className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active =
                  activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      setActiveTab(tab.id)
                    }
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                      active
                        ? "bg-primary-soft text-primary shadow-sm"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        active
                          ? "bg-card text-primary shadow-sm"
                          : "bg-muted/70 text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <span className="min-w-0">
                      <span
                        className={`block text-xs font-semibold ${
                          active
                            ? "text-primary"
                            : "text-foreground/90"
                        }`}
                      >
                        {tab.label}
                      </span>

                      <span className="mt-0.5 block truncate text-[9px] text-muted-foreground">
                        {tab.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-border p-3">
              <div className="rounded-xl bg-muted/50 p-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />

                  <span className="text-[10px] font-semibold">
                    DentFlow Workspace
                  </span>
                </div>

                <p className="mt-1 text-[9px] leading-4 text-muted-foreground">
                  Your clinic settings are
                  protected and synced with
                  your workspace.
                </p>
              </div>
            </div>
          </aside>

          <main className="min-w-0 rounded-[26px] border border-border bg-card shadow-soft">
            <div className="border-b border-border px-5 py-5 sm:px-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-primary">
                    Settings
                  </p>

                  <h2 className="mt-1 text-xl font-semibold tracking-tight">
                    {activeTabInfo?.label}
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {activeTabInfo?.description}
                  </p>
                </div>

                <div className="hidden h-10 w-10 items-center justify-center rounded-xl bg-muted sm:flex">
                  {activeTabInfo &&
                    (() => {
                      const Icon =
                        activeTabInfo.icon;

                      return (
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      );
                    })()}
                </div>
              </div>
            </div>

            {/* ============================================================ */}
            {/* GENERAL                                                        */}
            {/* ============================================================ */}

            {activeTab === "general" && (
              <div className="space-y-8 p-5 sm:p-6">
                <section>
                  <SectionHeader
                    icon={Building2}
                    title="Clinic profile"
                    description="Basic information displayed across your DentFlow workspace."
                  />

                  <div className="grid gap-5 md:grid-cols-2">
                    <Field
                      label="Clinic name"
                      value={clinicName}
                      onChange={setClinicName}
                    />

                    <Field
                      label="Phone number"
                      value={phone}
                      onChange={setPhone}
                    />

                    <Field
                      label="Email address"
                      value={email}
                      onChange={setEmail}
                      type="email"
                    />

                    <Field
                      label="Website"
                      value={website}
                      onChange={setWebsite}
                      hint="Coming soon"
                    />

                    <div className="md:col-span-2">
                      <Field
                        label="Clinic address"
                        value={address}
                        onChange={setAddress}
                      />
                    </div>
                  </div>
                </section>

                <section className="border-t border-border pt-7">
                  <SectionHeader
                    icon={Globe2}
                    title="Regional preferences"
                    description="Choose how DentFlow displays dates, times and clinic information."
                  />

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <div className="mb-2 text-xs font-semibold">
                        Timezone
                      </div>

                      <SelectField
                        value={timezone}
                        onChange={setTimezone}
                      >
                        <option value="Africa/Casablanca">
                          Africa/Casablanca
                          (GMT+1)
                        </option>

                        <option value="Europe/Paris">
                          Europe/Paris (GMT+1)
                        </option>

                        <option value="Europe/London">
                          Europe/London (GMT+0)
                        </option>

                        <option value="UTC">
                          UTC
                        </option>
                      </SelectField>
                    </div>

                    <div>
                      <div className="mb-2 text-xs font-semibold">
                        Appointment duration
                      </div>

                      <SelectField
                        value={
                          appointmentDuration
                        }
                        onChange={
                          setAppointmentDuration
                        }
                      >
                        <option value="15">
                          15 minutes
                        </option>

                        <option value="20">
                          20 minutes
                        </option>

                        <option value="30">
                          30 minutes
                        </option>

                        <option value="45">
                          45 minutes
                        </option>

                        <option value="60">
                          60 minutes
                        </option>
                      </SelectField>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* ============================================================ */}
            {/* SCHEDULE                                                       */}
            {/* ============================================================ */}

            {activeTab === "schedule" && (
              <div className="p-5 sm:p-6">
                <SectionHeader
                  icon={Clock3}
                  title="Working hours"
                  description="Define when patients can book appointments with your clinic."
                />

                <div className="overflow-hidden rounded-2xl border border-border">
                  {(
                    Object.keys(
                      workingHours,
                    ) as DayKey[]
                  ).map((day, index) => {
                    const item =
                      workingHours[day];

                    return (
                      <div
                        key={day}
                        className={`flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between ${
                          index !== 0
                            ? "border-t border-border"
                            : ""
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Toggle
                            checked={
                              item.enabled
                            }
                            onChange={(value) =>
                              updateDay(day, {
                                enabled:
                                  value,
                              })
                            }
                          />

                          <span
                            className={`w-24 text-sm font-medium ${
                              item.enabled
                                ? ""
                                : "text-muted-foreground"
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>

                        {item.enabled ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="time"
                              value={item.from}
                              onChange={(event) =>
                                updateDay(day, {
                                  from: event
                                    .target
                                    .value,
                                })
                              }
                              className="h-10 rounded-xl border border-border bg-background px-3 text-xs font-medium outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
                            />

                            <span className="text-xs text-muted-foreground">
                              to
                            </span>

                            <input
                              type="time"
                              value={item.to}
                              onChange={(event) =>
                                updateDay(day, {
                                  to: event
                                    .target
                                    .value,
                                })
                              }
                              className="h-10 rounded-xl border border-border bg-background px-3 text-xs font-medium outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
                            />
                          </div>
                        ) : (
                          <span className="rounded-full bg-muted px-3 py-1.5 text-[10px] font-semibold text-muted-foreground">
                            Closed
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 rounded-2xl border border-primary/10 bg-primary-soft/40 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
                      <Clock3 className="h-4 w-4" />
                    </div>

                    <div>
                      <p className="text-xs font-semibold">
                        Booking availability
                      </p>

                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                        Patients will only be
                        able to book
                        appointments inside
                        these working hours.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* BILLING                                                        */}
            {/* ============================================================ */}

            {activeTab === "billing" && (
              <div className="space-y-8 p-5 sm:p-6">
                <section>
                  <SectionHeader
                    icon={CreditCard}
                    title="Billing preferences"
                    description="Configure the currency and invoice behaviour for your clinic."
                  />

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <div className="mb-2 text-xs font-semibold">
                        Clinic currency
                      </div>

                      <SelectField
                        value={currency}
                        onChange={setCurrency}
                      >
                        <option value="MAD">
                          MAD — Moroccan Dirham
                        </option>

                        <option value="EUR">
                          EUR — Euro
                        </option>

                        <option value="USD">
                          USD — US Dollar
                        </option>

                        <option value="GBP">
                          GBP — British Pound
                        </option>
                      </SelectField>
                    </div>

                    <div>
                      <div className="mb-2 text-xs font-semibold">
                        Invoice language
                      </div>

                      <SelectField
                        value="fr"
                        onChange={() => {}}
                      >
                        <option value="fr">
                          Français
                        </option>

                        <option value="ar">
                          العربية
                        </option>

                        <option value="en">
                          English
                        </option>
                      </SelectField>
                    </div>
                  </div>
                </section>

                <section className="border-t border-border pt-7">
                  <h3 className="text-sm font-semibold">
                    Invoice options
                  </h3>

                  <div className="mt-4 space-y-3">
                    <SettingRow
                      icon={CreditCard}
                      title="Show payment status"
                      description="Display paid, pending and overdue status on invoices."
                      checked
                      onChange={() => {}}
                    />

                    <SettingRow
                      icon={Mail}
                      title="Email invoices automatically"
                      description="Send a copy to the patient after creating an invoice."
                      checked
                      onChange={() => {}}
                    />
                  </div>
                </section>
              </div>
            )}

            {/* ============================================================ */}
            {/* TEAM                                                           */}
            {/* ============================================================ */}

            {activeTab === "team" && (
              <div className="p-5 sm:p-6">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <SectionHeader
                    icon={Users}
                    title="Team members"
                    description="Manage your clinic staff and access levels."
                  />

                  <button
                    type="button"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-glow transition hover:bg-primary/90"
                  >
                    <Plus className="h-4 w-4" />
                    Add member
                  </button>
                </div>

                <div className="overflow-hidden rounded-2xl border border-border">
                  {team.map(
                    (member, index) => (
                      <div
                        key={member.id}
                        className={`flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between ${
                          index !== 0
                            ? "border-t border-border"
                            : ""
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                            <UserRound className="h-4 w-4" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold">
                                {member.name}
                              </p>

                              {member.role ===
                                "Admin" && (
                                <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-primary">
                                  Admin
                                </span>
                              )}
                            </div>

                            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                              {member.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-[10px] font-semibold">
                            {member.role}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              toggleTeamMember(
                                member.id,
                              )
                            }
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[10px] font-semibold ${
                              member.active
                                ? "bg-emerald-500/10 text-emerald-600"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {member.active ? (
                              <>
                                <Check className="h-3 w-3" />
                                Active
                              </>
                            ) : (
                              <>
                                <X className="h-3 w-3" />
                                Inactive
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* NOTIFICATIONS                                                  */}
            {/* ============================================================ */}

            {activeTab ===
              "notifications" && (
              <div className="p-5 sm:p-6">
                <SectionHeader
                  icon={Bell}
                  title="Notifications"
                  description="Control how DentFlow keeps your team and patients informed."
                />

                <div className="space-y-3">
                  <SettingRow
                    icon={Clock3}
                    title="Appointment reminders"
                    description="Send reminders before upcoming appointments."
                    checked={
                      notifications.appointmentReminder
                    }
                    onChange={(value) =>
                      setNotifications(
                        (current) => ({
                          ...current,
                          appointmentReminder:
                            value,
                        }),
                      )
                    }
                  />

                  <SettingRow
                    icon={Mail}
                    title="Email reminders"
                    description="Send appointment reminders through email."
                    checked={
                      notifications.emailReminder
                    }
                    onChange={(value) =>
                      setNotifications(
                        (current) => ({
                          ...current,
                          emailReminder: value,
                        }),
                      )
                    }
                  />

                  <SettingRow
                    icon={Bell}
                    title="SMS reminders"
                    description="Send appointment reminders through SMS."
                    checked={
                      notifications.smsReminder
                    }
                    onChange={(value) =>
                      setNotifications(
                        (current) => ({
                          ...current,
                          smsReminder: value,
                        }),
                      )
                    }
                  />

                  <SettingRow
                    icon={CreditCard}
                    title="Payment receipts"
                    description="Notify patients when a payment is recorded."
                    checked={
                      notifications.paymentReceipt
                    }
                    onChange={(value) =>
                      setNotifications(
                        (current) => ({
                          ...current,
                          paymentReceipt: value,
                        }),
                      )
                    }
                  />

                  <SettingRow
                    icon={Stethoscope}
                    title="Treatment reminders"
                    description="Remind patients about upcoming treatments."
                    checked={
                      notifications.treatmentReminder
                    }
                    onChange={(value) =>
                      setNotifications(
                        (current) => ({
                          ...current,
                          treatmentReminder:
                            value,
                        }),
                      )
                    }
                  />

                  <SettingRow
                    icon={Bell}
                    title="Missed appointment alerts"
                    description="Notify the team when a patient misses an appointment."
                    checked={
                      notifications.missedAppointment
                    }
                    onChange={(value) =>
                      setNotifications(
                        (current) => ({
                          ...current,
                          missedAppointment:
                            value,
                        }),
                      )
                    }
                  />
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* AI                                                             */}
            {/* ============================================================ */}

            {activeTab === "ai" && (
              <div className="p-5 sm:p-6">
                <div className="mb-6 overflow-hidden rounded-2xl border border-primary/15 bg-primary-soft/40 p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
                      <Sparkles className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        DentFlow AI Assistant
                      </p>

                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        Configure how AI assists
                        your clinic workflow.
                        AI suggestions should
                        always be reviewed by a
                        qualified clinician.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <SettingRow
                    icon={UserRound}
                    title="Patient summaries"
                    description="Generate concise summaries from patient records."
                    checked={
                      ai.patientSummary
                    }
                    onChange={(value) =>
                      setAi((current) => ({
                        ...current,
                        patientSummary: value,
                      }))
                    }
                  />

                  <SettingRow
                    icon={Stethoscope}
                    title="Treatment suggestions"
                    description="Show AI-assisted treatment suggestions inside clinical workflows."
                    checked={
                      ai.treatmentSuggestions
                    }
                    onChange={(value) =>
                      setAi((current) => ({
                        ...current,
                        treatmentSuggestions:
                          value,
                      }))
                    }
                  />

                  <SettingRow
                    icon={Sparkles}
                    title="Auto-generate clinical notes"
                    description="Generate draft notes after appointments."
                    checked={ai.autoNotes}
                    onChange={(value) =>
                      setAi((current) => ({
                        ...current,
                        autoNotes: value,
                      }))
                    }
                  />

                  <SettingRow
                    icon={Clock3}
                    title="Appointment insights"
                    description="Provide operational insights based on appointment activity."
                    checked={
                      ai.appointmentInsights
                    }
                    onChange={(value) =>
                      setAi((current) => ({
                        ...current,
                        appointmentInsights:
                          value,
                      }))
                    }
                  />

                  <SettingRow
                    icon={Sparkles}
                    title="Clinical assistant"
                    description="Enable the DentFlow AI assistant inside the workspace."
                    checked={
                      ai.clinicalAssistant
                    }
                    onChange={(value) =>
                      setAi((current) => ({
                        ...current,
                        clinicalAssistant: value,
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* SECURITY                                                       */}
            {/* ============================================================ */}

            {activeTab === "security" && (
              <div className="p-5 sm:p-6">
                <SectionHeader
                  icon={ShieldCheck}
                  title="Security"
                  description="Protect your DentFlow workspace and clinic account."
                />

                <div className="space-y-3">
                  <SettingRow
                    icon={LockKeyhole}
                    title="Two-factor authentication"
                    description="Require an additional verification step when signing in."
                    checked={
                      security.twoFactor
                    }
                    onChange={(value) =>
                      setSecurity(
                        (current) => ({
                          ...current,
                          twoFactor: value,
                        }),
                      )
                    }
                  />

                  <SettingRow
                    icon={Bell}
                    title="Login alerts"
                    description="Notify admins when a new device signs into the workspace."
                    checked={
                      security.loginAlerts
                    }
                    onChange={(value) =>
                      setSecurity(
                        (current) => ({
                          ...current,
                          loginAlerts: value,
                        }),
                      )
                    }
                  />

                  <SettingRow
                    icon={Moon}
                    title="Automatic session timeout"
                    description="Automatically sign users out after a period of inactivity."
                    checked={
                      security.sessionTimeout
                    }
                    onChange={(value) =>
                      setSecurity(
                        (current) => ({
                          ...current,
                          sessionTimeout: value,
                        }),
                      )
                    }
                  />
                </div>

                <div className="mt-6 rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

                    <div>
                      <p className="text-xs font-semibold">
                        Workspace security
                      </p>

                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                        Keep your clinic account
                        protected by using
                        strong passwords and
                        enabling two-factor
                        authentication.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SAVE BAR                                                         */}
            {/* ---------------------------------------------------------------- */}

            <div className="sticky bottom-0 z-10 border-t border-border bg-card/95 p-4 backdrop-blur-xl sm:px-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  {saved ? (
                    <>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                        <Check className="h-3.5 w-3.5" />
                      </span>

                      <p className="text-xs font-medium text-emerald-600">
                        Changes saved successfully
                      </p>
                    </>
                  ) : error ? (
                    <p className="text-[11px] text-red-600">
                      Some changes could not
                      be saved.
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">
                      Changes are ready to be
                      saved.
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      window.location.reload()
                    }
                    disabled={saving}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-xs font-semibold transition hover:bg-muted disabled:opacity-50"
                  >
                    Discard
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSave}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-glow transition hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        Save changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </AppShell>
  );
}