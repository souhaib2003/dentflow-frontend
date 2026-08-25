import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pill, AlertTriangle, Activity, StickyNote } from "lucide-react";
import { AppShell, PageHeader } from "@/components/dental/AppShell";
import { MedicalAlerts, ClinicalTimeline } from "@/components/dental/PatientSections";

export const Route = createFileRoute("/medical-records")({
  head: () => ({
    meta: [
      { title: "Medical Records — DentFlow" },
      { name: "description", content: "Medical history, allergies, chronic diseases, medications, and clinical notes." },
      { property: "og:title", content: "Medical Records — DentFlow" },
      { property: "og:description", content: "Full medical background for informed clinical decisions." },
    ],
  }),
  component: MedicalRecordsPage,
});

const diseases = [
  { name: "Type 2 Diabetes", since: "2022", severity: "Controlled" },
  { name: "Hypertension", since: "2023", severity: "Mild" },
];

const allergies = [
  { name: "Penicillin", reaction: "Rash · anaphylaxis risk", severity: "Severe" },
  { name: "Latex", reaction: "Contact dermatitis", severity: "Moderate" },
];

const medications = [
  { name: "Metformin 500mg", dose: "2× daily", since: "2022" },
  { name: "Lisinopril 10mg", dose: "1× daily", since: "2023" },
  { name: "Amoxicillin 500mg", dose: "3× daily · 7 days", since: "Apr 22, 2026" },
];

const notes = [
  { title: "Patient has sensitivity on cold", body: "Recommend desensitizing toothpaste and follow-up in 2 weeks.", date: "May 10, 2026", author: "Dr. Yassine Smaili" },
  { title: "Reviewed X-Ray of #36", body: "Root canal successful. Crown recommended within 30 days.", date: "Apr 22, 2026", author: "Dr. Yassine Smaili" },
  { title: "Initial consultation", body: "Patient reports mild pain on left mandible. Scheduled X-ray.", date: "Apr 08, 2026", author: "Dr. Layla Bouziane" },
];

function MedicalRecordsPage() {
  return (
    <AppShell>
      <PageHeader
        title="Medical Records"
        description="Yassine El Amrani · complete medical background"
        actions={
          <button className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium hover:bg-muted">
            <Plus className="h-4 w-4" /> Add Record
          </button>
        }
      />

      <MedicalAlerts />

      <div className="grid gap-6 lg:grid-cols-3">
        <RecordCard icon={AlertTriangle} title="Allergies" color="text-red-600 bg-red-500/10">
          <ul className="space-y-2.5">
            {allergies.map((a) => (
              <li key={a.name} className="rounded-xl border border-border/70 bg-surface p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">{a.name}</div>
                  <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-600">
                    {a.severity}
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{a.reaction}</div>
              </li>
            ))}
          </ul>
        </RecordCard>

        <RecordCard icon={Activity} title="Chronic Diseases" color="text-amber-700 bg-amber-500/10">
          <ul className="space-y-2.5">
            {diseases.map((d) => (
              <li key={d.name} className="rounded-xl border border-border/70 bg-surface p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">{d.name}</div>
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                    {d.severity}
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">Since {d.since}</div>
              </li>
            ))}
          </ul>
        </RecordCard>

        <RecordCard icon={Pill} title="Medications" color="text-violet-600 bg-violet-500/10">
          <ul className="space-y-2.5">
            {medications.map((m) => (
              <li key={m.name} className="rounded-xl border border-border/70 bg-surface p-3">
                <div className="text-sm font-semibold">{m.name}</div>
                <div className="mt-1 text-xs text-muted-foreground">{m.dose} · since {m.since}</div>
              </li>
            ))}
          </ul>
        </RecordCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ClinicalTimeline />
        <div className="rounded-2xl border border-border bg-card shadow-soft">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <StickyNote className="h-4 w-4" />
              </span>
              <h3 className="text-base font-semibold">Doctor Notes</h3>
            </div>
            <button className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              <Plus className="h-3 w-3" /> Add Note
            </button>
          </div>
          <ul className="space-y-0 px-6 pb-6">
            {notes.map((n, i) => (
              <li key={i} className="relative border-l border-border pl-6 pb-5 last:pb-0">
                <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full border-2 border-card bg-primary" />
                <div className="text-sm font-semibold">{n.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{n.date}</span>
                  <span className="h-1 w-1 rounded-full bg-border" />
                  <span>{n.author}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}

function RecordCard({
  icon: Icon,
  title,
  color,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="flex items-center gap-2">
        <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="text-base font-semibold">{title}</h3>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}
