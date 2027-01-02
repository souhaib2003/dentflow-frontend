import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  HeartPulse,
  LayoutGrid,
  Mail,
  Pencil,
  Phone,
  Stethoscope,
  Target,
  User,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { AppShell } from "@/components/dental/AppShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AddPatientModal from "@/components/patients/AddPatientModal";
import api from "@/lib/api"; // beddel l path ila l axios dyalk f blassa khra

export const Route = createFileRoute("/patients_/$id")({
  component: PatientDetails,
});

// ila smiyat les colonnes f table dental_charts mkhtalfin, beddelhom hna
const toothOf = (r: any) => Number(r.tooth_number ?? r.tooth);
const stateOf = (r: any) => r.condition ?? r.status ?? "--";

// numérotation FDI (snan dyal lkbar)
const ARCHES = [
  [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
];

const card = "rounded-2xl border border-border bg-card p-4 shadow-soft";
const money = (v: unknown) => `${Number(v ?? 0).toLocaleString()} MAD`;

function show(v: unknown): string {
  if (v === null || v === undefined || v === "") return "--";
  if (typeof v === "object") return JSON.stringify(v);
  const s = String(v);
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? new Date(s).toLocaleDateString() : s;
}

function PatientDetails() {
  const { id } = Route.useParams();
  const [patient, setPatient] = useState<any>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);

  const load = () =>
    api
      .get(`/patients/${id}`)
      .then((res) => setPatient(res.data.data ?? res.data))
      .catch((err) => setError(err.message));

  useEffect(() => {
    setPatient(null);
    setError("");
    load();
  }, [id]);

  return (
    <AppShell>
      <div className="space-y-6">
        <Link to="/patients" className="text-sm font-medium text-primary">
          ← Back to patients
        </Link>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {!error && !patient && <p className="text-sm">Loading...</p>}
        {patient && <Content patient={patient} onEdit={() => setEditing(true)} />}

        <AddPatientModal
          open={editing}
          patient={patient}
          onClose={() => setEditing(false)}
          onSuccess={async () => {
            await load();
            setEditing(false);
          }}
        />
      </div>
    </AppShell>
  );
}

function Content({ patient, onEdit }: { patient: any; onEdit: () => void }) {
  const [tab, setTab] = useState("Summary");

  const age = patient.birth_date
    ? Math.floor((Date.now() - new Date(patient.birth_date).getTime()) / 31557600000)
    : null;

  const treatments: any[] = patient.treatments ?? [];
  const done = treatments.filter((t) => t.status === "completed").length;
  const percent = treatments.length ? Math.round((done / treatments.length) * 100) : 0;

  const next = [...(patient.appointments ?? [])]
    .filter((a) => new Date(a.starts_at).getTime() > Date.now() && a.status !== "cancelled")
    .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())[0];

  const paid = (patient.invoices ?? [])
    .filter((i: any) => i.status === "paid")
    .reduce((sum: number, i: any) => sum + Number(i.total ?? 0), 0);

  const charts: any[] = patient.dental_charts ?? [];

  const info = [
    ["Phone", patient.phone],
    ["Email", patient.email],
    ["Gender", patient.gender],
    ["Birth date", patient.birth_date],
    ["Blood group", patient.blood_group],
    ["Address", patient.address],
  ];

  const medical = [
    ["Allergies", patient.allergies],
    ["Medical history", patient.medical_history],
    ["Notes", patient.notes],
  ];

  const tabs = [
    ["Summary", LayoutGrid],
    ["Info", User],
    ["Clinical", Stethoscope],
    ["Appointments", Calendar],
    ["Billing", Wallet],
  ] as const;

  return (
    <>
      <div className="flex flex-wrap items-center gap-4 border-b border-border pb-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-muted font-bold">
          {patient.first_name?.charAt(0)}
          {patient.last_name?.charAt(0)}
        </div>
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
            {patient.full_name}
            <span className={`h-2.5 w-2.5 rounded-full ${patient.status === "inactive" ? "bg-red-500" : "bg-emerald-500"}`} />
          </h1>
          <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
            {age !== null && <span>{age} years</span>}
            {patient.phone && (
              <a href={`tel:${patient.phone}`} aria-label="Call" className="text-primary">
                <Phone className="h-4 w-4" />
              </a>
            )}
            {patient.email && (
              <a href={`mailto:${patient.email}`} aria-label="Email" className="text-primary">
                <Mail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="ml-auto flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex h-auto w-full flex-wrap rounded-xl p-1">
          {tabs.map(([name, Icon]) => (
            <TabsTrigger key={name} value={name} className="flex-1 gap-2 rounded-lg py-2">
              <Icon className="h-4 w-4" />
              {name}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="Summary" className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <Summary title="Treatments" icon={Target} link="Open treatments" onOpen={() => setTab("Clinical")}>
            <p className="font-semibold">{done}/{treatments.length} completed · {percent}%</p>
            <div className="mt-3 h-2 rounded-full bg-muted">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${percent}%` }} />
            </div>
          </Summary>
          <Summary title="Next appointment" icon={Calendar} link="View appointments" onOpen={() => setTab("Appointments")}>
            <p className="text-lg font-semibold">{next ? show(next.starts_at) : "No upcoming appointments"}</p>
          </Summary>
          <Summary title="Last visit" icon={CalendarCheck} link="View history" onOpen={() => setTab("Appointments")}>
            <p className="text-lg font-semibold">{show(patient.last_visit)}</p>
          </Summary>
          <Summary title="Balance" icon={Wallet} link="Open billing" onOpen={() => setTab("Billing")}>
            <p className="flex justify-between text-sm"><span>Total paid</span><b>{money(paid)}</b></p>
            <p className="mt-2 flex justify-between text-sm"><span>Outstanding</span><b>{money(patient.balance)}</b></p>
          </Summary>
          <Summary title="Dental chart" icon={Stethoscope} link="Open dental chart" onOpen={() => setTab("Clinical")}>
            <p><b className="text-2xl">{charts.length}</b> records</p>
            {charts.slice(0, 3).map((r, i) => (
              <p key={r.id ?? i} className="text-sm text-muted-foreground">· {stateOf(r)} #{toothOf(r)}</p>
            ))}
          </Summary>
          <Summary title="Medical history" icon={HeartPulse} link="View details" onOpen={() => setTab("Info")}>
            <p className="text-sm">{show(patient.medical_history)}</p>
            <p className="mt-2 text-sm text-muted-foreground">Allergies: {show(patient.allergies)}</p>
          </Summary>
        </TabsContent>

        <TabsContent value="Info" className="mt-5 space-y-4">
          <Fields items={info} />
          <Fields items={medical} />
          <Records data={patient.medical_record} />
        </TabsContent>
        <TabsContent value="Clinical" className="mt-5 space-y-4">
          <Odontogram records={charts} />
          <h2 className="text-sm font-semibold">Treatments</h2>
          <Records data={treatments} />
        </TabsContent>
        <TabsContent value="Appointments" className="mt-5">
          <Records data={patient.appointments} />
        </TabsContent>
        <TabsContent value="Billing" className="mt-5">
          <Records data={patient.invoices} />
        </TabsContent>
      </Tabs>
    </>
  );
}

function Summary({
  title,
  icon: Icon,
  link,
  onOpen,
  children,
}: {
  title: string;
  icon: LucideIcon;
  link: string;
  onOpen: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-[190px] flex-col rounded-2xl border border-border bg-card shadow-soft">
      <div className="flex-1 p-5">
        <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </p>
        {children}
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="flex items-center justify-between border-t border-border px-5 py-3 text-sm text-primary hover:bg-primary/5"
      >
        {link}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function Fields({ items }: { items: any[][] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className={card}>
          <p className="text-[10px] uppercase text-muted-foreground">{label}</p>
          <p className="mt-1 break-words text-sm font-semibold text-foreground">{show(value)}</p>
        </div>
      ))}
    </div>
  );
}

function Odontogram({ records }: { records: any[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const of = (tooth: number) => records.filter((r) => toothOf(r) === tooth);

  return (
    <div className="space-y-4">
      <div className={`${card} space-y-4 overflow-x-auto`}>
        {ARCHES.map((arch) => (
          <div key={arch[0]} className="flex w-max gap-1">
            {arch.map((tooth) => (
              <button
                key={tooth}
                type="button"
                onClick={() => setSelected(tooth === selected ? null : tooth)}
                title={of(tooth).map(stateOf).join(", ")}
                className={`h-12 w-9 rounded-lg border text-xs font-semibold ${
                  of(tooth).length ? "border-amber-500 bg-amber-500/15 text-amber-600" : "border-border text-muted-foreground"
                } ${selected === tooth ? "ring-2 ring-primary" : ""}`}
              >
                {tooth}
              </button>
            ))}
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        {selected ? `Senna ${selected}` : "Clicki 3la senna bach tchouf les détails dyalha."}
      </p>
      <Records data={selected ? of(selected) : records} />
    </div>
  );
}

function Records({ data }: { data: any }) {
  const rows: any[] = Array.isArray(data) ? data : data ? [data] : [];

  if (!rows.length) {
    return <p className={`${card} text-xs text-muted-foreground`}>Walo mssjjel.</p>;
  }

  const keys = Object.keys(rows[0]).filter(
    (k) => !["id", "clinic_id", "patient_id", "updated_at"].includes(k)
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full text-left text-xs">
        <thead className="bg-muted/50 uppercase text-muted-foreground">
          <tr>
            {keys.map((k) => (
              <th key={k} className="p-3">{k.replace(/_/g, " ")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i} className="border-t border-border">
              {keys.map((k) => (
                <td key={k} className="p-3">{show(row[k])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
} 