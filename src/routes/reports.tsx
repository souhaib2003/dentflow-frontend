import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, CalendarDays, CircleDollarSign, Download, PieChart as PieIcon, Stethoscope, Users } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import api from "@/lib/api";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports — DentFlow" }] }),
  component: ReportsPage,
});

type Overview = {
  revenue: number;
  revenue_by_month: Record<string, number>;
  new_patients: number;
  patients_by_month: Record<string, number>;
  appointments: number;
  appointments_by_status: Record<string, number>;
  treatments: number;
  top_treatments: { name: string; value: number }[];
};

const periods = {
  "this-month": "This month",
  "last-month": "Last month",
  "last-3-months": "Last 3 months",
  "this-year": "This year",
};
type Period = keyof typeof periods;

const pad = (n: number) => String(n).padStart(2, "0");
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function getRange(period: Period) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  if (period === "last-month") return { from: new Date(y, m - 1, 1), to: new Date(y, m, 0) };
  const from =
    period === "this-year" ? new Date(y, 0, 1) : new Date(y, period === "this-month" ? m : m - 2, 1);
  return { from, to: now };
}

// Tous les mois de la période, même ceux à zéro
function byMonth(values: Record<string, number>, from: Date, to: Date) {
  const rows = [];
  for (let d = new Date(from); d <= to; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    rows.push({ name: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }), value: values[key] ?? 0 });
  }
  return rows;
}

const money = (v: number) => `${v.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} MAD`;

const COLORS = ["#2563EB", "#8B5CF6", "#06B6D4", "#10B981", "#F59E0B", "#F43F5E"];
const tick = { fontSize: 10, fill: "#64748B" };

function StatCard({ title, value, description, icon: Icon }: { title: string; value: string | number; description: string; icon: typeof BarChart3 }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 opacity-0 blur-3xl transition-opacity group-hover:opacity-100" />
      <div className="relative">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon className="h-[18px] w-[18px]" />
        </div>
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
        <p className="mt-1 text-[10px] text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function ChartCard({ title, description, icon: Icon, children }: { title: string; description: string; icon: typeof BarChart3; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-0.5 text-[10px] text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

function Trend({ data, label, color }: { data: { name: string; value: number }[]; label: string; color: string }) {
  return (
    <div className="h-[290px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 15, right: 15, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={tick} />
          <YAxis tickLine={false} axisLine={false} tick={tick} allowDecimals={false} />
          <Tooltip />
          <Line type="monotone" dataKey="value" name={label} stroke={color} strokeWidth={3} dot={{ r: 4, fill: color, stroke: "#FFFFFF", strokeWidth: 2 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function ReportsPage() {
  const [period, setPeriod] = useState<Period>("this-year");
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const { from, to } = getRange(period);
    setData(null);
    setError("");

    api
      .get("/reports/overview", { params: { from_date: isoDate(from), to_date: isoDate(to) } })
      .then((res) => active && setData(res.data))
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load reports."));

    return () => {
      active = false;
    };
  }, [period]);

  const { from, to } = getRange(period);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ["Metric", "Value"],
      ["From", isoDate(from)],
      ["To", isoDate(to)],
      ["Revenue (MAD)", data.revenue],
      ["Appointments", data.appointments],
      ["New patients", data.new_patients],
      ["Procedures", data.treatments],
    ];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `report-${period}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <AppShell>
      <PageHeader
        title="Reports"
        description="Your clinic activity"
        actions={
          <>
            <select value={period} onChange={(e) => setPeriod(e.target.value as Period)} aria-label="Period" className="h-10 rounded-xl border border-border bg-card px-3 text-sm font-semibold">
              {Object.entries(periods).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <button type="button" onClick={exportCsv} disabled={!data} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:bg-muted disabled:opacity-50">
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </>
        }
      />

      {!data ? (
        <p role="status" className={`text-sm ${error ? "text-red-600" : "text-muted-foreground"}`}>
          {error || "Loading..."}
        </p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total revenue" value={money(data.revenue)} description={`${periods[period]} revenue`} icon={CircleDollarSign} />
            <StatCard title="Appointments" value={data.appointments} description="Total appointments" icon={CalendarDays} />
            <StatCard title="New patients" value={data.new_patients} description="Patients acquired" icon={Users} />
            <StatCard title="Treatments" value={data.treatments} description="Procedures added" icon={Stethoscope} />
          </div>

          <ChartCard title="Revenue overview" description="Monthly clinic revenue (MAD)" icon={CircleDollarSign}>
            <Trend data={byMonth(data.revenue_by_month, from, to)} label="Revenue" color="#2563EB" />
          </ChartCard>

          <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard title="Patient growth" description="New patients acquired each month" icon={Users}>
              <Trend data={byMonth(data.patients_by_month, from, to)} label="New patients" color="#8B5CF6" />
            </ChartCard>

            <ChartCard title="Treatment performance" description="Most performed treatments" icon={Stethoscope}>
              {data.top_treatments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No procedures in this period.</p>
              ) : (
                <div className="h-[290px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.top_treatments} layout="vertical">
                      <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" horizontal={false} />
                      <XAxis type="number" tickLine={false} axisLine={false} tick={tick} allowDecimals={false} />
                      <YAxis type="category" dataKey="name" width={110} tickLine={false} axisLine={false} tick={tick} />
                      <Tooltip />
                      <Bar dataKey="value" name="Treatments" radius={[0, 7, 7, 0]} barSize={22}>
                        {data.top_treatments.map((t, i) => (
                          <Cell key={t.name} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>
          </div>

          <ChartCard title="Appointment status" description="Appointment distribution" icon={PieIcon}>
            {data.appointments === 0 ? (
              <p className="text-sm text-muted-foreground">No appointments in this period.</p>
            ) : (
              <div className="grid items-center gap-4 md:grid-cols-2">
                <div className="relative h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={Object.entries(data.appointments_by_status).map(([name, value]) => ({ name, value }))} dataKey="value" nameKey="name" innerRadius={68} outerRadius={96} paddingAngle={4}>
                        {Object.keys(data.appointments_by_status).map((name, i) => (
                          <Cell key={name} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-2xl font-bold">{data.appointments}</p>
                    <p className="text-[10px] text-muted-foreground">Total</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {Object.entries(data.appointments_by_status).map(([status, count], i) => (
                    <li key={status} className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2.5 text-xs font-medium capitalize">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      {status.replace(/_/g, " ")}
                      <span className="ml-auto font-bold">{count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </ChartCard>
        </div>
      )}
    </AppShell>
  );
}