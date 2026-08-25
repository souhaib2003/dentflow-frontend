import { UserPlus, Users } from "lucide-react";

import { Button } from "@/components/ui/button";

interface EmptyPatientsProps {
  onAddPatient: () => void;
}

export default function EmptyPatients({
  onAddPatient,
}: EmptyPatientsProps) {
  return (
    <div
      className="
        flex
        min-h-[420px]
        flex-col
        items-center
        justify-center
        rounded-2xl
        border
        border-dashed
        border-border
        bg-card
        px-8
        text-center
      "
    >
      {/* ICON */}
      <div
        className="
          flex
          h-14
          w-14
          items-center
          justify-center
          rounded-2xl
          bg-primary/10
          text-primary
          ring-1
          ring-primary/10
        "
      >
        <Users
          className="h-6 w-6"
          strokeWidth={2}
        />
      </div>

      {/* TITLE */}
      <h2
        className="
          mt-5
          text-lg
          font-semibold
          tracking-tight
          text-foreground
        "
      >
        No Patients Found
      </h2>

      {/* DESCRIPTION */}
      <p
        className="
          mt-2
          max-w-md
          text-sm
          leading-6
          text-muted-foreground
        "
      >
        Your patient list is currently empty. Add your first
        patient to start managing appointments, treatments,
        invoices and medical records.
      </p>

      {/* ACTION */}
      <Button
        type="button"
        onClick={onAddPatient}
        className="
          mt-7
          inline-flex
          items-center
          gap-2
          rounded-xl
          px-4
          py-2.5
          text-sm
          font-semibold
          shadow-sm
          transition-all
          hover:-translate-y-0.5
          hover:shadow-md
        "
      >
        <UserPlus className="h-4 w-4" />
        Add First Patient
      </Button>
    </div>
  );
}