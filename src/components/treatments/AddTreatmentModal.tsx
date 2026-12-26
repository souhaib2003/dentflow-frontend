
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
  CalendarDays,
  ClipboardPlus,
  FilePlus2,
  Sparkles,
  UserRound,
} from "lucide-react";

import TreatmentForm from "./TreatmentForm";


interface AddTreatmentModalProps {
  open: boolean;
  onClose: () => void;

  patientId: number;
  treatmentPlanId: number;

  patientName?: string;
  planTitle?: string;

  onSuccess?: () => void;
}

export default function AddTreatmentModal({
  open,
  onClose,
  patientId,
  treatmentPlanId,
  patientName,
  planTitle,
  onSuccess,
}: AddTreatmentModalProps) {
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
          max-h-[92vh]
          max-w-2xl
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
            px-6
            py-5
            sm:px-7
          "
        >
          {/* Premium accent */}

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

          <div className="flex items-start gap-4 pr-8">
            {/* Icon */}

            <div
              className="
                relative
                flex
                h-12
                w-12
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
                  from-primary/10
                  via-transparent
                  to-primary/5
                "
              />

              <ClipboardPlus
                className="relative h-5 w-5"
                strokeWidth={2}
              />
            </div>

            {/* Title */}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <DialogTitle className="text-xl font-bold tracking-tight">
                  Add Procedure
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

              <DialogDescription className="mt-1.5 text-sm leading-5">
                Add a new procedure to this treatment plan.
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
            px-6
            py-4
            sm:px-7
          "
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Patient */}

            <div
              className="
                flex
                items-center
                gap-3
                rounded-2xl
                border
                border-border
                bg-card
                px-4
                py-3
                shadow-sm
                transition-all
                duration-200
                hover:border-primary/20
                hover:shadow-md
              "
            >
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-primary/10
                  text-primary
                "
              >
                <UserRound
                  className="h-4 w-4"
                  strokeWidth={2}
                />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-wider
                    text-muted-foreground
                  "
                >
                  Patient
                </p>

                <p className="mt-0.5 truncate text-sm font-semibold">
                  {patientName || `Patient #${patientId}`}
                </p>
              </div>
            </div>

            {/* Treatment Plan */}

            <div
              className="
                flex
                items-center
                gap-3
                rounded-2xl
                border
                border-border
                bg-card
                px-4
                py-3
                shadow-sm
                transition-all
                duration-200
                hover:border-primary/20
                hover:shadow-md
              "
            >
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-primary/10
                  text-primary
                "
              >
                <CalendarDays
                  className="h-4 w-4"
                  strokeWidth={2}
                />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-wider
                    text-muted-foreground
                  "
                >
                  Treatment Plan
                </p>

                <p className="mt-0.5 truncate text-sm font-semibold">
                  {planTitle || `Plan #${treatmentPlanId}`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            FORM BODY
        ====================================================== */}

        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            px-6
            py-6
            sm:px-7
          "
        >
          <TreatmentForm
            patientId={patientId}
            treatmentPlanId={treatmentPlanId}
            onSuccess={handleSuccess}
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
            px-6
            py-4
            sm:px-7
          "
        >
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="
              h-10
              rounded-xl
              px-4
              transition-all
              duration-200
              hover:-translate-y-0.5
            "
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="treatment-form"
            className="
              h-10
              rounded-xl
              px-5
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

            Add Procedure
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
