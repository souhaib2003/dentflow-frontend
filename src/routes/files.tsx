import { createFileRoute } from "@tanstack/react-router";
import { Upload, FileText, Pill, FileSignature, FileImage } from "lucide-react";
import { AppShell, PageHeader } from "@/components/dental/AppShell";
import { XRayGallery } from "@/components/dental/PatientSections";

export const Route = createFileRoute("/files")({
  head: () => ({
    meta: [
      { title: "Files — DentFlow" },
      { name: "description", content: "X-rays, consent forms, prescriptions, scans and clinical documents in one place." },
      { property: "og:title", content: "Files — DentFlow" },
      { property: "og:description", content: "All patient documents, organized." },
    ],
  }),
  component: FilesPage,
});

const groups = [
  {
    title: "Documents",
    icon: FileText,
    color: "text-primary bg-primary-soft",
    items: [
      { name: "Treatment-Estimate-2026.pdf", size: "180 KB", date: "May 12, 2026" },
      { name: "Referral-Orthodontist.pdf", size: "92 KB", date: "Apr 28, 2026" },
    ],
  },
  {
    title: "Prescriptions",
    icon: Pill,
    color: "text-violet-600 bg-violet-500/10",
    items: [
      { name: "Amoxicillin-500mg.pdf", size: "58 KB", date: "Apr 22, 2026" },
      { name: "Ibuprofen-400mg.pdf", size: "42 KB", date: "Apr 22, 2026" },
    ],
  },
  {
    title: "Consent Forms",
    icon: FileSignature,
    color: "text-emerald-600 bg-emerald-500/10",
    items: [
      { name: "Consent-Root-Canal.pdf", size: "142 KB", date: "Apr 22, 2026" },
      { name: "Consent-Crown.pdf", size: "138 KB", date: "May 10, 2026" },
    ],
  },
  {
    title: "Attachments",
    icon: FileImage,
    color: "text-amber-700 bg-amber-500/10",
    items: [
      { name: "Insurance-Card-Front.jpg", size: "620 KB", date: "Feb 02, 2026" },
      { name: "ID-Copy.pdf", size: "410 KB", date: "Feb 02, 2026" },
    ],
  },
];

function FilesPage() {
  return (
    <AppShell>
      <PageHeader
        title="Files & Documents"
        description="Every clinical file for this patient"
        actions={
          <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow hover:bg-primary/90">
            <Upload className="h-4 w-4" /> Upload File
          </button>
        }
      />

      <XRayGallery />

      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map((g) => {
          const Icon = g.icon;
          return (
            <div key={g.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="flex items-center gap-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${g.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="text-base font-semibold">{g.title}</h3>
                <span className="ml-auto text-[11px] text-muted-foreground">{g.items.length} files</span>
              </div>
              <ul className="mt-4 space-y-2">
                {g.items.map((f) => (
                  <li
                    key={f.name}
                    className="group flex items-center gap-3 rounded-xl border border-border/70 bg-surface px-3 py-2.5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-soft"
                  >
                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${g.color}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{f.name}</div>
                      <div className="text-[11px] text-muted-foreground">{f.size} · {f.date}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
