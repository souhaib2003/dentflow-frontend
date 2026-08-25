
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import {
  ClipboardList,
  FilePlus2,
  Sparkles,
  Users,
} from "lucide-react";

import TreatmentPlanForm from "./TreatmentPlanForm";

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
}

interface NewTreatmentPlanModalProps {
  open: boolean;
  onClose: () => void;
  patients: Patient[];
  onSuccess?: () => void;
}

export default function NewTreatmentPlanModal({
  open,
  onClose,
  patients,
  onSuccess,
}: NewTreatmentPlanModalProps) {
  const handleSuccess = () => {
    onSuccess?.();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          onClose();
        }
      }}
    >
      <DialogContent
        className="
          flex
          max-h-[90vh]
          w-[calc(100%-1.5rem)]
          max-w-3xl
          flex-col
          overflow-hidden
          rounded-3xl
          border
          border-border
          bg-background
          p-0
          shadow-2xl
        "
      >
        {/* =====================================================
            HEADER
        ====================================================== */}

        <DialogHeader
          className="
            relative
            shrink-0
            border-b
            border-border
            bg-card
            px-5
            py-4
            sm:px-7
            sm:py-5
          "
        >
          {/* Premium top accent */}

          <div
            className="
              pointer-events-none
              absolute
              inset-x-0
              top-0
              h-1
              bg-gradient-to-r
              from-primary/70
              via-primary
              to-primary/30
            "
          />

          <div className="flex items-start gap-3.5 pr-8">
            {/* Icon */}

            <div
              className="
                relative
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                overflow-hidden
                rounded-2xl
                bg-primary/10
                text-primary
                ring-1
                ring-primary/10
              "
            >
              <div
                className="
                  pointer-events-none
                  absolute
                  inset-0
                  bg-gradient-to-br
                  from-primary/15
                  via-transparent
                  to-primary/5
                "
              />

              <FilePlus2
                className="relative h-5 w-5"
                strokeWidth={2}
              />
            </div>

            {/* Title */}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle
                  className="
                    text-lg
                    font-bold
                    tracking-tight
                    sm:text-xl
                  "
                >
                  New Treatment Plan
                </DialogTitle>

                <span
                  className="
                    inline-flex
                    items-center
                    gap-1
                    rounded-full
                    bg-primary/10
                    px-2
                    py-0.5
                    text-[10px]
                    font-semibold
                    text-primary
                  "
                >
                  <Sparkles
                    className="h-3 w-3"
                    strokeWidth={2}
                  />

                  New
                </span>
              </div>

              <DialogDescription
                className="
                  mt-1
                  max-w-xl
                  text-xs
                  leading-5
                  text-muted-foreground
                  sm:text-sm
                "
              >
                Create and organize a patient's clinical
                treatment plan.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* =====================================================
            CONTEXT
        ====================================================== */}

        <div
          className="
            shrink-0
            border-b
            border-border
            bg-muted/20
            px-5
            py-3
            sm:px-7
          "
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            {/* Patients */}

            <ContextCard
              icon={<Users className="h-4 w-4" />}
              label="Patients"
              value={`${patients.length} ${
                patients.length === 1
                  ? "patient"
                  : "patients"
              } available`}
            />

            {/* Treatment Plan */}

            <ContextCard
              icon={<ClipboardList className="h-4 w-4" />}
              label="Treatment Plan"
              value="Clinical care plan"
            />
          </div>
        </div>

        {/* =====================================================
            FORM
        ====================================================== */}

        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            overscroll-contain
            px-5
            py-5
            sm:px-7
            sm:py-6
          "
        >
          <TreatmentPlanForm
            patients={patients}
            onSuccess={handleSuccess}
            onCancel={onClose}
          />
        </div>

        {/* =====================================================
            FOOTER
        ====================================================== */}

        <DialogFooter
          className="
            shrink-0
            border-t
            border-border
            bg-card
            px-5
            py-3
            sm:px-7
            sm:py-4
          "
        >
          <div className="flex w-full items-center justify-end gap-2.5">
            {/* Cancel */}

            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={false}
              className="
                h-10
                rounded-xl
                px-4
                text-sm
                font-medium
                transition-all
                duration-200
                hover:-translate-y-0.5
              "
            >
              Cancel
            </Button>

            {/* Submit */}

            <Button
              type="submit"
              form="treatment-plan-form"
              className="
                h-10
                rounded-xl
                px-5
                text-sm
                font-semibold
                shadow-sm
                transition-all
                duration-200
                hover:-translate-y-0.5
                hover:shadow-md
                active:scale-[0.98]
              "
            >
              <FilePlus2
                className="mr-2 h-4 w-4"
                strokeWidth={2}
              />

              Create Treatment Plan
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================
   CONTEXT CARD
============================================================ */

function ContextCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        flex
        min-w-0
        items-center
        gap-3
        rounded-2xl
        border
        border-border
        bg-card
        px-3.5
        py-2.5
        transition-all
        duration-200
        hover:border-primary/20
        hover:shadow-sm
      "
    >
      <div
        className="
          flex
          h-8
          w-8
          shrink-0
          items-center
          justify-center
          rounded-xl
          bg-primary/10
          text-primary
        "
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p
          className="
            text-[9px]
            font-bold
            uppercase
            tracking-[0.12em]
            text-muted-foreground
          "
        >
          {label}
        </p>

        <p className="mt-0.5 truncate text-xs font-semibold sm:text-sm">
          {value}
        </p>
      </div>
    </div>
  );
}
