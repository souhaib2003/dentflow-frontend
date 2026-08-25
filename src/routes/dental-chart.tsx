import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell, PageHeader } from "@/components/dental/AppShell";
import { DentalChart, type ToothStatus } from "@/components/dental/DentalChart";
import { ToothClinicalPanel } from "@/components/dental/PatientSections";

export const Route = createFileRoute("/dental-chart")({
  head: () => ({
    meta: [
      { title: "Dental Chart — DentFlow" },
      { name: "description", content: "Interactive odontogram with per-tooth history, X-rays, notes, and AI recommendations." },
      { property: "og:title", content: "Dental Chart — DentFlow" },
      { property: "og:description", content: "Everything about a patient's teeth in one focused view." },
    ],
  }),
  component: DentalChartPage,
});

function DentalChartPage() {
  const [selectedTooth, setSelectedTooth] = useState<{ n: number; status: ToothStatus }>({ n: 36, status: "crown" });

  return (
    <AppShell>
      <PageHeader
        title="Dental Chart"
        description="Yassine El Amrani · #PT-2026-0021 — click any tooth to inspect its clinical details."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <DentalChart
          selectedTooth={selectedTooth.n}
          onSelect={(n, status) => setSelectedTooth({ n, status })}
        />
        <ToothClinicalPanel tooth={selectedTooth} />
      </div>
    </AppShell>
  );
}
