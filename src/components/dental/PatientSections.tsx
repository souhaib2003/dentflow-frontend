import {
  AlertTriangle,
  Sparkles,
  Activity,
  CheckCircle2,
  CalendarX2,
  Wallet,
  Image as ImageIcon,
  Upload,
  Plus,
  FileText,
  Download,
  Receipt,
  CreditCard,
  StickyNote,
  CalendarPlus,
  Stethoscope,
  Pill,
  X,
  ChevronRight,
  ShieldCheck,
  TrendingUp,
  ClipboardList,
  FileImage,
  FileSignature,
} from "lucide-react";
import { useState } from "react";
import { statusLabel, treatmentLog, type ToothStatus } from "./DentalChart";

/* -------------------------- Medical Alerts -------------------------- */

const alerts = [
  { label: "Penicillin Allergy", tone: "danger" as const },
  { label: "Type 2 Diabetes", tone: "warning" as const },
  { label: "Hypertension", tone: "warning" as const },
  { label: "Anticoagulants", tone: "info" as const },
];

const toneClass: Record<"danger" | "warning" | "info", string> = {
  danger: "bg-red-500/10 text-red-600 ring-1 ring-red-500/20",
  warning: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20",
  info: "bg-primary-soft text-primary ring-1 ring-primary/15",
};

export function MedicalAlerts() {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-red-500/15 bg-gradient-to-r from-red-500/5 via-amber-500/5 to-transparent px-5 py-4 shadow-soft">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div>
          <div className="text-xs font-medium text-muted-foreground">Medical Alerts</div>
          <div className="text-sm font-semibold">4 active conditions</div>
        </div>
      </div>
      <div className="ml-auto flex flex-wrap gap-2">
        {alerts.map((a) => (
          <span
            key={a.label}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${toneClass[a.tone]}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {a.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* -------------------------- Analytics Cards -------------------------- */

const stats = [
  { label: "Total Visits", value: "24", trend: "+3 this year", icon: Activity, color: "text-primary bg-primary-soft" },
  { label: "Completed Treatments", value: "18", trend: "92% success", icon: CheckCircle2, color: "text-emerald-600 bg-emerald-500/10" },
  { label: "Missed Appointments", value: "2", trend: "Last: Mar 4", icon: CalendarX2, color: "text-amber-700 bg-amber-500/10" },
  { label: "Outstanding Balance", value: "$1,240", trend: "2 invoices", icon: Wallet, color: "text-red-600 bg-red-500/10" },
];

export function AnalyticsCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div
            key={s.label}
            className="group rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
          >
            <div className="flex items-center justify-between">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.color}`}>
                <Icon className="h-4 w-4" />
              </span>
              <TrendingUp className="h-3.5 w-3.5 text-muted-foreground/60 transition group-hover:text-primary" />
            </div>
            <div className="mt-4 text-2xl font-semibold tracking-tight tabular-nums">{s.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
            <div className="mt-2 text-[11px] font-medium text-muted-foreground/80">{s.trend}</div>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------- AI Patient Summary -------------------------- */

export function AIPatientSummary() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary-soft via-card to-card p-6 shadow-soft">
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-glow">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold">AI Patient Summary</div>
            <div className="text-[11px] text-muted-foreground">Generated 2 min ago · Reviewed by Dr. Smaili</div>
          </div>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            Live
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-foreground/80">
          Yassine is a <span className="font-medium text-foreground">28-year-old male</span> with well-controlled Type 2 diabetes and a penicillin allergy. Over the past 3 months he completed
          <span className="font-medium text-foreground"> a root canal and crown on #36</span> and is currently mid-plan on a composite restoration for #22. Compliance is high with only
          <span className="font-medium text-foreground"> 2 missed appointments</span> historically.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <SummaryStat label="Outstanding" value="$1,240" tone="text-red-600" />
          <SummaryStat label="Next Recommended" value="Filling #22" tone="text-primary" />
          <SummaryStat label="Risk Score" value="Low" tone="text-emerald-600" />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-glow transition hover:bg-primary/90">
            <Sparkles className="h-3.5 w-3.5" /> Ask AI
          </button>
          <button className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted">
            Regenerate
          </button>
          <button className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted">
            View Full Report
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryStat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-xl border border-border/70 bg-card/70 p-3 backdrop-blur">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className={`mt-1 text-base font-semibold tabular-nums ${tone}`}>{value}</div>
    </div>
  );
}

/* -------------------------- Treatment Plan -------------------------- */

const planItems = [
  { name: "Initial Exam & X-Rays", status: "done", tooth: "—" },
  { name: "Scaling & Root Planing", status: "done", tooth: "Full mouth" },
  { name: "Root Canal", status: "done", tooth: "#36" },
  { name: "Crown Placement", status: "done", tooth: "#36" },
  { name: "Composite Filling", status: "in-progress", tooth: "#22" },
  { name: "Whitening Session", status: "pending", tooth: "—" },
  { name: "Follow-up Review", status: "pending", tooth: "—" },
];

export function TreatmentPlan() {
  const done = planItems.filter((p) => p.status === "done").length;
  const pct = Math.round((done / planItems.length) * 100);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">Treatment Plan</h3>
          <p className="text-xs text-muted-foreground">7 procedures · Started Apr 08, 2026</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-muted-foreground">Progress</div>
            <div className="text-sm font-semibold tabular-nums">{done}/{planItems.length} · {pct}%</div>
          </div>
        </div>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="mt-5 space-y-2">
        {planItems.map((p, i) => (
          <li
            key={i}
            className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 transition hover:border-border hover:bg-muted/40"
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                p.status === "done"
                  ? "bg-emerald-500 text-white"
                  : p.status === "in-progress"
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "border border-dashed border-border text-muted-foreground"
              }`}
            >
              {p.status === "done" ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{p.name}</div>
              <div className="text-[11px] text-muted-foreground">Tooth {p.tooth}</div>
            </div>
            <span
              className={`hidden rounded-full px-2 py-0.5 text-[10px] font-medium capitalize sm:inline-flex ${
                p.status === "done"
                  ? "bg-emerald-500/10 text-emerald-600"
                  : p.status === "in-progress"
                  ? "bg-primary-soft text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {p.status.replace("-", " ")}
            </span>
            <ChevronRight className="h-4 w-4 text-muted-foreground/40 transition group-hover:translate-x-0.5 group-hover:text-foreground" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------- Financial Summary -------------------------- */

export function FinancialSummary() {
  const total = 4820;
  const paid = 3580;
  const insurance = 1200;
  const remaining = total - paid;
  const paidPct = Math.round((paid / total) * 100);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Financial Summary</h3>
          <p className="text-xs text-muted-foreground">Lifetime billing overview</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
          <ShieldCheck className="h-3 w-3" /> Insured
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <FinCell label="Total Cost" value={`$${total.toLocaleString()}`} />
        <FinCell label="Paid" value={`$${paid.toLocaleString()}`} tone="text-emerald-600" />
        <FinCell label="Remaining" value={`$${remaining.toLocaleString()}`} tone="text-red-600" />
        <FinCell label="Insurance" value={`$${insurance.toLocaleString()}`} tone="text-primary" />
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Payment progress</span>
          <span className="tabular-nums">{paidPct}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
            style={{ width: `${paidPct}%` }}
          />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-muted">
          <Receipt className="h-3.5 w-3.5" /> Invoices (6)
        </button>
        <button className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-muted">
          <CreditCard className="h-3.5 w-3.5" /> Payments (9)
        </button>
      </div>
    </div>
  );
}

function FinCell({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-xl border border-border/70 bg-surface p-3">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className={`mt-1 text-base font-semibold tabular-nums ${tone ?? ""}`}>{value}</div>
    </div>
  );
}

/* -------------------------- X-Ray Gallery -------------------------- */

const xrayCategories = ["All", "Panoramic", "Bitewing", "Periapical", "CBCT"] as const;

const xrays = [
  { id: 1, category: "Panoramic", date: "May 10, 2026", tooth: "Full", gradient: "from-slate-900 via-slate-700 to-slate-500" },
  { id: 2, category: "Periapical", date: "Apr 22, 2026", tooth: "#36", gradient: "from-zinc-900 via-zinc-600 to-zinc-400" },
  { id: 3, category: "Bitewing", date: "Apr 08, 2026", tooth: "#22", gradient: "from-neutral-900 via-neutral-600 to-neutral-400" },
  { id: 4, category: "Periapical", date: "Mar 15, 2026", tooth: "#14", gradient: "from-gray-900 via-gray-600 to-gray-400" },
  { id: 5, category: "CBCT", date: "Feb 02, 2026", tooth: "Mandible", gradient: "from-stone-900 via-stone-600 to-stone-400" },
];

export function XRayGallery() {
  const [category, setCategory] = useState<string>("All");
  const [preview, setPreview] = useState<(typeof xrays)[number] | null>(null);
  const filtered = category === "All" ? xrays : xrays.filter((x) => x.category === category);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">X-Ray Gallery</h3>
          <p className="text-xs text-muted-foreground">{xrays.length} images · latest May 10, 2026</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-glow hover:bg-primary/90">
          <Upload className="h-3.5 w-3.5" /> Upload X-Ray
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {xrayCategories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              category === c
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((x) => (
          <button
            key={x.id}
            onClick={() => setPreview(x)}
            className="group relative aspect-square overflow-hidden rounded-xl border border-border transition hover:-translate-y-0.5 hover:shadow-card"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${x.gradient}`} />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.25),transparent_60%)]" />
            <div className="absolute inset-x-2 bottom-2 flex items-center justify-between text-[10px] font-medium text-white">
              <span className="rounded bg-black/40 px-1.5 py-0.5 backdrop-blur">{x.category}</span>
              <span className="rounded bg-black/40 px-1.5 py-0.5 backdrop-blur">{x.tooth}</span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/20 group-hover:opacity-100">
              <ImageIcon className="h-6 w-6 text-white drop-shadow" />
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-10 text-center">
            <ImageIcon className="h-6 w-6 text-muted-foreground/50" />
            <p className="mt-2 text-sm text-muted-foreground">No {category} images yet</p>
            <button className="mt-2 text-xs font-medium text-primary hover:underline">Upload the first one</button>
          </div>
        )}
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setPreview(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-card shadow-card animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60"
              onClick={() => setPreview(null)}
            >
              <X className="h-4 w-4" />
            </button>
            <div className={`aspect-video w-full bg-gradient-to-br ${preview.gradient}`}>
              <div className="h-full w-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.25),transparent_60%)]" />
            </div>
            <div className="flex items-center justify-between border-t border-border p-4">
              <div>
                <div className="text-sm font-semibold">{preview.category} · Tooth {preview.tooth}</div>
                <div className="text-xs text-muted-foreground">{preview.date}</div>
              </div>
              <button className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted">
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------- Files & Documents -------------------------- */

const files = [
  { name: "Consent-Form-Root-Canal.pdf", size: "142 KB", type: "Consent", icon: FileSignature, date: "Apr 22, 2026" },
  { name: "Panoramic-Scan-May10.dcm", size: "3.4 MB", type: "Scan", icon: FileImage, date: "May 10, 2026" },
  { name: "Prescription-Amoxicillin.pdf", size: "58 KB", type: "Prescription", icon: Pill, date: "Apr 22, 2026" },
  { name: "Insurance-Claim-Q2.pdf", size: "220 KB", type: "Report", icon: FileText, date: "Apr 30, 2026" },
];

export function FilesDocuments() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Files & Documents</h3>
          <p className="text-xs text-muted-foreground">{files.length} files · updated today</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted">
          <Upload className="h-3.5 w-3.5" /> Upload
        </button>
      </div>
      <ul className="mt-4 space-y-2">
        {files.map((f) => {
          const Icon = f.icon;
          return (
            <li
              key={f.name}
              className="group flex items-center gap-3 rounded-xl border border-border/70 bg-surface px-3 py-2.5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-soft"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{f.name}</div>
                <div className="text-[11px] text-muted-foreground">{f.type} · {f.size} · {f.date}</div>
              </div>
              <button className="opacity-0 transition group-hover:opacity-100">
                <Download className="h-4 w-4 text-muted-foreground hover:text-foreground" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------- Quick Actions Panel -------------------------- */

const quickActions = [
  { label: "Schedule Appointment", icon: CalendarPlus, primary: true },
  { label: "Add Treatment", icon: Stethoscope },
  { label: "Upload X-Ray", icon: Upload },
  { label: "Create Invoice", icon: Receipt },
  { label: "Record Payment", icon: CreditCard },
  { label: "Add Clinical Note", icon: StickyNote },
];

export function QuickActionsPanel() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Quick Actions</h3>
        <span className="text-[11px] text-muted-foreground">⌘K</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {quickActions.map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.label}
              className={`group flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-xs font-medium transition ${
                a.primary
                  ? "border-primary/30 bg-primary text-primary-foreground shadow-glow hover:bg-primary/90"
                  : "border-border bg-surface hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary-soft/40"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  a.primary ? "bg-primary-foreground/15" : "bg-primary-soft text-primary"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1 leading-tight">{a.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------- Clinical Timeline -------------------------- */

type EventType = "appointment" | "treatment" | "payment" | "xray" | "note" | "prescription" | "invoice";

const timelineEvents: {
  type: EventType;
  title: string;
  detail: string;
  date: string;
  time: string;
}[] = [
  { type: "treatment", title: "Crown placement completed", detail: "Tooth #36 · Dr. Yassine Smaili", date: "May 10, 2026", time: "10:30" },
  { type: "xray", title: "Panoramic X-ray captured", detail: "Full mouth · High resolution", date: "May 10, 2026", time: "10:05" },
  { type: "payment", title: "Payment received", detail: "$620 · Visa •••• 4242", date: "May 10, 2026", time: "11:15" },
  { type: "invoice", title: "Invoice #INV-2049 issued", detail: "Crown + materials · $980", date: "May 10, 2026", time: "11:00" },
  { type: "prescription", title: "Amoxicillin 500mg prescribed", detail: "7 days · 3× daily", date: "Apr 22, 2026", time: "16:20" },
  { type: "treatment", title: "Root canal completed", detail: "Tooth #36 · 90 min", date: "Apr 22, 2026", time: "15:00" },
  { type: "note", title: "Sensitivity noted on cold", detail: "Recommended desensitizing paste", date: "Apr 22, 2026", time: "16:45" },
  { type: "appointment", title: "Consultation scheduled", detail: "Filling #22 · May 27", date: "Apr 15, 2026", time: "09:00" },
];

const typeStyle: Record<EventType, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  appointment: { icon: CalendarPlus, color: "bg-primary-soft text-primary" },
  treatment: { icon: Stethoscope, color: "bg-emerald-500/10 text-emerald-600" },
  payment: { icon: CreditCard, color: "bg-emerald-500/10 text-emerald-600" },
  xray: { icon: FileImage, color: "bg-slate-500/10 text-slate-600" },
  note: { icon: StickyNote, color: "bg-amber-500/10 text-amber-700" },
  prescription: { icon: Pill, color: "bg-violet-500/10 text-violet-600" },
  invoice: { icon: Receipt, color: "bg-primary-soft text-primary" },
};

const timelineFilters: (EventType | "all")[] = ["all", "appointment", "treatment", "payment", "xray", "note", "prescription", "invoice"];

export function ClinicalTimeline() {
  const [filter, setFilter] = useState<EventType | "all">("all");
  const events = filter === "all" ? timelineEvents : timelineEvents.filter((e) => e.type === filter);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">Clinical Timeline</h3>
          <p className="text-xs text-muted-foreground">Chronological patient activity</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {timelineFilters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                filter === f
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-6 space-y-4">
        {events.map((e, i) => {
          const Icon = typeStyle[e.type].icon;
          return (
            <li key={i} className="relative flex gap-4">
              <div className="flex flex-col items-center">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${typeStyle[e.type].color}`}>
                  <Icon className="h-4 w-4" />
                </span>
                {i < events.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
              </div>
              <div className="flex-1 pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold">{e.title}</div>
                  <div className="text-[11px] tabular-nums text-muted-foreground">
                    {e.date} · {e.time}
                  </div>
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">{e.detail}</div>
              </div>
            </li>
          );
        })}
        {events.length === 0 && (
          <li className="flex flex-col items-center rounded-xl border border-dashed border-border py-8">
            <ClipboardList className="h-6 w-6 text-muted-foreground/50" />
            <p className="mt-2 text-sm text-muted-foreground">No events for this filter</p>
          </li>
        )}
      </ul>
    </div>
  );
}

/* -------------------------- Tooth Clinical Panel -------------------------- */

const toothXrays: Record<number, string[]> = {
  36: ["from-slate-900 via-slate-700 to-slate-500", "from-zinc-900 via-zinc-600 to-zinc-400"],
  22: ["from-neutral-900 via-neutral-600 to-neutral-400"],
};

const toothNotes: Record<number, { author: string; text: string; date: string }[]> = {
  36: [
    { author: "Dr. Y. Smaili", text: "Crown well-seated, occlusion checked.", date: "May 10" },
    { author: "Dr. Y. Smaili", text: "Root canal successful, no residual infection.", date: "Apr 22" },
  ],
  22: [{ author: "Dr. L. Bouziane", text: "Small distal caries, plan composite.", date: "Apr 08" }],
};

const toothAI: Record<number, string> = {
  36: "Restoration stable. Recommend 6-month recall with bitewing to monitor margins. Consider night guard given mild bruxism signals.",
  22: "Early-stage caries. Composite filling in next visit recommended. Reinforce interdental hygiene on distal surface.",
};

export function ToothClinicalPanel({ tooth }: { tooth: { n: number; status: ToothStatus } }) {
  const timeline = treatmentLog[tooth.n] ?? [];
  const xraysForTooth = toothXrays[tooth.n] ?? [];
  const notesForTooth = toothNotes[tooth.n] ?? [];
  const aiText = toothAI[tooth.n];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-muted-foreground">Selected Tooth</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-2xl font-bold tracking-tight">#{tooth.n}</span>
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-medium capitalize"
                style={{
                  background: `color-mix(in oklab, var(--tooth-${tooth.status}) 18%, transparent)`,
                  color: `var(--tooth-${tooth.status})`,
                }}
              >
                {statusLabel[tooth.status]}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-medium text-primary">
            FDI · Adult
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <MiniStat label="Treatments" value={String(timeline.length)} />
          <MiniStat label="X-Rays" value={String(xraysForTooth.length)} />
          <MiniStat label="Notes" value={String(notesForTooth.length)} />
        </div>

        <div className="mt-5 border-t border-border pt-4">
          <div className="text-sm font-semibold">Treatment History</div>
          {timeline.length > 0 ? (
            <ul className="mt-3 space-y-3">
              {timeline.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <div className="mt-1 flex flex-col items-center">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    {i < timeline.length - 1 && <span className="mt-1 h-6 w-px bg-border" />}
                  </div>
                  <div>
                    <div className="text-[11px] text-muted-foreground">{t.date}</div>
                    <div className="text-sm font-medium">{t.treatment}</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyMini text="No treatments recorded" />
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">X-Rays</div>
          <button className="text-[11px] font-medium text-primary hover:underline">+ Attach</button>
        </div>
        {xraysForTooth.length > 0 ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {xraysForTooth.map((g, i) => (
              <div key={i} className={`aspect-square overflow-hidden rounded-lg bg-gradient-to-br ${g}`}>
                <div className="h-full w-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.25),transparent_60%)]" />
              </div>
            ))}
          </div>
        ) : (
          <EmptyMini text="No X-rays attached to this tooth" />
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">Doctor Notes</div>
          <button className="text-[11px] font-medium text-primary hover:underline">+ Add</button>
        </div>
        {notesForTooth.length > 0 ? (
          <ul className="mt-3 space-y-3">
            {notesForTooth.map((n, i) => (
              <li key={i} className="rounded-lg border border-border/60 bg-surface p-3">
                <p className="text-sm text-foreground/80">{n.text}</p>
                <div className="mt-1.5 text-[11px] text-muted-foreground">
                  {n.author} · {n.date}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyMini text="No notes for this tooth yet" />
        )}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary-soft to-card p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div className="text-sm font-semibold">AI Recommendation</div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-foreground/80">
          {aiText ?? "No AI insight yet. Add treatment or notes to generate a tailored recommendation for this tooth."}
        </p>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-surface p-2.5 text-center">
      <div className="text-base font-semibold tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}

function EmptyMini({ text }: { text: string }) {
  return (
    <div className="mt-3 rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
      {text}
    </div>
  );
}

/* -------------------------- Skeletons -------------------------- */

export function CardSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-2xl border border-border bg-card p-6 shadow-soft ${className}`}>
      <div className="h-4 w-32 rounded bg-muted" />
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-muted" />
        <div className="h-3 w-5/6 rounded bg-muted" />
        <div className="h-3 w-2/3 rounded bg-muted" />
      </div>
    </div>
  );
}

export { Plus };
