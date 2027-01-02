import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import { getClinicSettings, updateClinicSettings } from "@/features/auth/api";
import api from "@/lib/api";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — DentFlow" }] }),
  component: SettingsPage,
});

type Day = { label: string; enabled: boolean; from: string; to: string };

const day = (label: string, from = "09:00", to = "19:00", enabled = true): Day => ({ label, enabled, from, to });

const defaultHours: Record<string, Day> = {
  monday: day("Monday"),
  tuesday: day("Tuesday"),
  wednesday: day("Wednesday"),
  thursday: day("Thursday"),
  friday: day("Friday"),
  saturday: day("Saturday", "10:00", "14:00"),
  sunday: day("Sunday", "10:00", "14:00", false),
};

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
  currency: "MAD",
  timezone: "Africa/Casablanca",
  appointment_duration: "30",
};

const input = "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary";

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 rounded-2xl border border-border bg-card p-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

function Label({ text, children, wide }: { text: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "md:col-span-2" : ""}`}>
      <span className="mb-2 block text-xs font-semibold">{text}</span>
      {children}
    </label>
  );
}

function ProfileSection() {
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .get("/me")
      .then((res) => {
        const u = res.data?.user ?? res.data?.data ?? res.data;
        setProfile({ name: u.name ?? "", email: u.email ?? "" });
        setReady(true);
      })
      .catch(() => setMessage("Unable to load your profile."));
  }, []);

  const [photo, setPhoto] = useState("");

  useEffect(() => {
    api
      .get("/me/avatar", { responseType: "blob" })
      .then((res) => setPhoto(URL.createObjectURL(res.data)))
      .catch(() => {}); // pas encore de photo
  }, []);

  const uploadPhoto = async (file?: File) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setMessage("The photo must be under 2 MB.");

    const form = new FormData();
    form.append("avatar", file);
    setMessage("Uploading...");
    try {
      await api.post("/me/avatar", form, { headers: { "Content-Type": "multipart/form-data" } });
      setPhoto(URL.createObjectURL(file));
      window.dispatchEvent(new Event("profile-updated"));
      setMessage("Photo saved.");
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Unable to upload the photo.");
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.put("/me", profile);
      window.dispatchEvent(new Event("profile-updated"));
      setMessage("Profile saved.");
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Unable to save your profile.");
    }
  };

  return (
    <form onSubmit={save} className="mb-6">
      <Section title="My profile" description="Your photo, name and login email.">
        <div className="mb-5 flex items-center gap-4">
          <div className="h-16 w-16 overflow-hidden rounded-full bg-muted">
            {photo && <img src={photo} alt="Your profile" className="h-full w-full object-cover" />}
          </div>
          <label className="cursor-pointer rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">
            Change photo
            <input type="file" accept=".jpg,.jpeg,.png,.webp" className="sr-only" onChange={(e) => void uploadPhoto(e.target.files?.[0])} />
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Label text="Full name">
            <input required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={input} />
          </Label>
          <Label text="Email">
            <input required type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={input} />
          </Label>
        </div>
        <div className="mt-4 flex items-center justify-end gap-3">
          <p role="status" className="mr-auto text-sm text-muted-foreground">{message}</p>
          <button type="submit" disabled={!ready} className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            Save profile
          </button>
        </div>
      </Section>
    </form>
  );
}

function SettingsPage() {
  const [form, setForm] = useState(emptyForm);
  const [hours, setHours] = useState(defaultHours);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", error: false });

  const load = useCallback(async () => {
    setLoading(true);
    setMessage({ text: "", error: false });
    try {
      const { clinic } = await getClinicSettings();
      setForm({
        name: clinic.name ?? "",
        phone: clinic.phone ?? "",
        email: clinic.email ?? "",
        address: clinic.address ?? "",
        currency: clinic.currency ?? "MAD",
        timezone: clinic.timezone ?? "Africa/Casablanca",
        appointment_duration: String(clinic.appointment_duration ?? 30),
      });

      const next = { ...defaultHours };
      Object.entries(clinic.working_hours ?? {}).forEach(([key, value]) => {
        if (key in next) next[key] = { ...next[key], ...(value as Partial<Day>) };
      });
      setHours(next);
      setLoaded(true);
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || "Unable to load settings.", error: true });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const field = (key: keyof typeof emptyForm) => ({
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
    className: input,
  });

  const updateDay = (key: string, patch: Partial<Day>) =>
    setHours((h) => ({ ...h, [key]: { ...h[key], ...patch } }));

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const invalid = Object.values(hours).find((d) => d.enabled && d.from >= d.to);
    if (invalid) {
      setMessage({ text: `${invalid.label}: closing time must be after opening time.`, error: true });
      return;
    }

    setSaving(true);
    setMessage({ text: "", error: false });
    try {
      await updateClinicSettings({
        ...form,
        appointment_duration: Number(form.appointment_duration),
        working_hours: hours,
      });
      window.dispatchEvent(new Event("profile-updated"));
      setMessage({ text: "Changes saved.", error: false });
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || "Unable to save settings.", error: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <PageHeader title="Settings" description="Your profile, clinic information and working hours" />

      <ProfileSection />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : !loaded ? (
        <div className="text-sm">
          <p role="alert" className="text-red-600">{message.text}</p>
          <button type="button" onClick={() => void load()} className="mt-3 rounded-xl border border-border px-4 py-2 font-semibold hover:bg-muted">
            Retry
          </button>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-6">
          <Section title="Clinic profile" description="Shown across your workspace.">
            <div className="grid gap-4 md:grid-cols-2">
              <Label text="Clinic name"><input required {...field("name")} /></Label>
              <Label text="Phone"><input type="tel" {...field("phone")} /></Label>
              <Label text="Email" wide><input type="email" {...field("email")} /></Label>
              <Label text="Address" wide><input {...field("address")} /></Label>
            </div>
          </Section>

          <Section title="Preferences" description="Currency, timezone and appointment length.">
            <div className="grid gap-4 md:grid-cols-3">
              <Label text="Currency">
                <select {...field("currency")}>
                  {["MAD", "EUR", "USD", "GBP"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Label>
              <Label text="Timezone">
                <select {...field("timezone")}>
                  {["Africa/Casablanca", "Europe/Paris", "Europe/London", "UTC"].map((z) => <option key={z}>{z}</option>)}
                </select>
              </Label>
              <Label text="Appointment duration">
                <select {...field("appointment_duration")}>
                  {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes</option>)}
                </select>
              </Label>
            </div>
          </Section>

          <Section title="Working hours" description="Tick the days your clinic is open.">
            <div className="divide-y divide-border">
              {Object.entries(hours).map(([key, d]) => (
                <div key={key} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <label className="flex items-center gap-3 text-sm font-medium">
                    <input type="checkbox" checked={d.enabled} onChange={(e) => updateDay(key, { enabled: e.target.checked })} className="h-4 w-4 accent-primary" />
                    {d.label}
                  </label>
                  {d.enabled ? (
                    <div className="flex items-center gap-2 text-sm">
                      <input type="time" required aria-label={`${d.label} opening`} value={d.from} onChange={(e) => updateDay(key, { from: e.target.value })} className="h-10 rounded-lg border border-border bg-background px-2" />
                      <span className="text-muted-foreground">to</span>
                      <input type="time" required aria-label={`${d.label} closing`} value={d.to} onChange={(e) => updateDay(key, { to: e.target.value })} className="h-10 rounded-lg border border-border bg-background px-2" />
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Closed</span>
                  )}
                </div>
              ))}
            </div>
          </Section>

          <div className="flex items-center justify-end gap-3">
            <p role="status" className={`mr-auto text-sm ${message.error ? "text-red-600" : "text-emerald-600"}`}>
              {message.text}
            </p>
            <button type="button" disabled={saving} onClick={() => void load()} className="h-10 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted disabled:opacity-50">
              Discard
            </button>
            <button type="submit" disabled={saving} className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </AppShell>
  );
}