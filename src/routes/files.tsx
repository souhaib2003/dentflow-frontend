import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Search } from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import api from "@/lib/api";

export const Route = createFileRoute("/files")({
  head: () => ({ meta: [{ title: "Files — DentFlow" }] }),
  component: FilesPage,
});

type Patient = {
  id: number;
  first_name: string;
  last_name: string;
  phone?: string | null;
  email?: string | null;
  gender?: "male" | "female" | null;
  birth_date?: string | null;
  blood_group?: string | null;
  status?: "active" | "inactive" | null;
};

function age(birthDate?: string | null) {
  if (!birthDate) return "—";
  const birth = new Date(birthDate);
  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();
  const months = today.getMonth() - birth.getMonth();
  if (months < 0 || (months === 0 && today.getDate() < birth.getDate())) years--;
  return `${years} yrs`;
}

function FilesPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/patients")
      .then((res) => {
        // Réponse simple ou paginée
        const body = res.data?.data ?? res.data;
        setPatients(Array.isArray(body) ? body : (body?.data ?? []));
      })
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load patients."),
      )
      .finally(() => setLoading(false));
  }, []);

  const query = search.trim().toLowerCase();
  const visible = patients.filter((p) =>
    `${p.first_name} ${p.last_name} ${p.phone ?? ""} ${p.email ?? ""}`
      .toLowerCase()
      .includes(query),
  );

  return (
    <AppShell>
      <PageHeader
        title="Files & Documents"
        description="Choose a patient to see their clinical files"
      />

      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone or email"
          aria-label="Search patients"
          className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Patient</th>
              {["Phone", "Email", "Gender", "Age", "Blood", "Status"].map((h) => (
                <th key={h} className="px-4 py-3 font-medium">{h}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id} className="border-b border-border/60 last:border-0 hover:bg-muted/50">
                <td className="whitespace-nowrap px-4 py-3 font-medium">
                  <Link to="/files/$patientId" params={{ patientId: String(p.id) }} className="block">
                    {p.first_name} {p.last_name}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{p.phone || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.email || "—"}</td>
                <td className="px-4 py-3 capitalize text-muted-foreground">{p.gender || "—"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{age(p.birth_date)}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.blood_group || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${p.status === "active" ? "bg-emerald-500/10 text-emerald-600" : "bg-muted text-muted-foreground"}`}>
                    {p.status || "—"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to="/files/$patientId"
                    params={{ patientId: String(p.id) }}
                    aria-label={`Open files of ${p.first_name} ${p.last_name}`}
                    className="inline-flex text-muted-foreground hover:text-primary"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(loading || error || visible.length === 0) && (
          <p className={`px-4 py-8 text-center text-sm ${error ? "text-red-600" : "text-muted-foreground"}`}>
            {loading ? "Loading..." : error || "No patient found."}
          </p>
        )}
      </div>
    </AppShell>
  );
}