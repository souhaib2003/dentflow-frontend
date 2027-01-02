import { Link, useNavigate } from "@tanstack/react-router";
import { PanelLeft, Search } from "lucide-react";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

import { getClinicSettings } from "@/features/auth/api";
import api from "@/lib/api";

// Charge toutes les pages d'une liste Laravel
async function fetchAll(url: string) {
  const all: any[] = [];
  let page = 1;
  let last = 1;
  do {
    const res = await api.get(url, { params: { page } });
    const list = res.data?.data?.data ?? res.data?.data ?? res.data;
    if (Array.isArray(list)) all.push(...list);
    last = res.data?.meta?.last_page ?? res.data?.data?.last_page ?? res.data?.last_page ?? 1;
    page++;
  } while (page <= last);
  return all;
}

const fullName = (p: any) =>
  p?.full_name || p?.name || [p?.first_name, p?.last_name].filter(Boolean).join(" ");

function GlobalSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{ patients: any[]; invoices: any[] } | null>(null);
  const [error, setError] = useState(false);

  // Données rechargées à chaque ouverture de la recherche
  const load = () => {
    setOpen(true);
    setError(false);
    Promise.all([fetchAll("/patients"), fetchAll("/invoices")])
      .then(([patients, invoices]) => setData({ patients, invoices }))
      .catch(() => setError(true));
  };

  const q = query.trim().toLowerCase();
  const match = (text: string) => text.toLowerCase().includes(q);

  const results = [
    ...(data?.patients ?? [])
      .filter((p) => match(`${fullName(p)} ${p.phone ?? ""}`))
      .slice(0, 5)
      .map((p) => ({ key: `p${p.id}`, label: fullName(p), hint: "Patient files", go: () => navigate({ to: "/files/$patientId", params: { patientId: String(p.id) } }) })),
    ...(data?.invoices ?? [])
      .filter((i) => match(`${i.invoice_number ?? ""} ${fullName(i.patient)}`))
      .slice(0, 5)
      .map((i) => ({ key: `i${i.id}`, label: i.invoice_number ?? `#${i.id}`, hint: fullName(i.patient) || "Invoice", go: () => navigate({ to: "/invoices/$invoiceId", params: { invoiceId: String(i.id) } }) })),
  ];

  const pick = (go: () => void) => {
    go();
    setQuery("");
    setOpen(false);
  };

  return (
    <div className="relative min-w-0 max-w-md flex-1" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={load}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (e.key === "Enter" && q && results[0]) pick(results[0].go);
        }}
        placeholder="Search patients or invoices..."
        aria-label="Search patients or invoices"
        className="h-10 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm outline-none focus:border-primary/40"
      />

      {open && q && (
        <div className="absolute left-0 right-0 top-12 max-h-80 overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-xl">
          {results.map((r) => (
            <button key={r.key} type="button" onClick={() => pick(r.go)} className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted">
              <span className="truncate font-medium">{r.label}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{r.hint}</span>
            </button>
          ))}
          {results.length === 0 && (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              {error ? "Search failed." : data ? "No result." : "Loading..."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

type TopBarProps = {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
};

export function TopBar({ collapsed, setCollapsed }: TopBarProps) {
  const [clinic, setClinic] = useState("");
  const [user, setUser] = useState("");
  const [avatar, setAvatar] = useState("");

  useEffect(() => {
    const load = () => {
      getClinicSettings()
        .then((res) => setClinic(res.clinic?.name ?? ""))
        .catch(console.error);
      api
        .get("/me")
        .then((res) => setUser((res.data?.user ?? res.data?.data ?? res.data)?.name ?? ""))
        .catch(console.error);
    };

    load();
    // Settings envoie cet événement après une sauvegarde
    window.addEventListener("profile-updated", load);
    return () => window.removeEventListener("profile-updated", load);
  }, []);

  // La photo passe par l'API pour envoyer le token
  useEffect(() => {
    let url = "";
    let active = true;
    const loadAvatar = () =>
      api
        .get("/me/avatar", { responseType: "blob" })
        .then((res) => {
          if (!active) return;
          URL.revokeObjectURL(url);
          url = URL.createObjectURL(res.data);
          setAvatar(url);
        })
        .catch(() => active && setAvatar(""));

    void loadAvatar();
    window.addEventListener("profile-updated", loadAvatar);
    return () => {
      active = false;
      window.removeEventListener("profile-updated", loadAvatar);
      URL.revokeObjectURL(url);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => setCollapsed((value) => !value)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition hover:bg-primary-soft hover:text-primary"
      >
        <PanelLeft className="h-4 w-4" />
      </button>

      <GlobalSearch />

      <div className="ml-auto flex min-w-0 items-center gap-3">
        {clinic && (
          <span className="hidden truncate text-sm font-medium text-muted-foreground sm:block">{clinic}</span>
        )}
        <Link
          to="/settings"
          aria-label="Open settings"
          title={user}
          className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground transition hover:opacity-90"
        >
          {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : initials(user) || "?"}
        </Link>
      </div>
    </header>
  );
}