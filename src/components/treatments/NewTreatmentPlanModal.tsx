import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FilePlus2 } from "lucide-react";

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
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="flex max-h-[90vh] w-[calc(100%-1.5rem)] max-w-3xl flex-col gap-0 overflow-hidden rounded-3xl border border-border bg-background p-0 shadow-2xl">
        {/* HEADER */}
        <DialogHeader className="relative shrink-0 border-b border-border bg-card px-5 py-4 sm:px-7 sm:py-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/70 via-primary to-primary/30" />

          <div className="flex items-start gap-3.5 pr-8">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
              <FilePlus2 className="h-5 w-5" strokeWidth={2} />
            </div>

            <div className="min-w-0 flex-1 text-left">
              <DialogTitle className="text-lg font-bold tracking-tight sm:text-xl">
                New Treatment Plan
              </DialogTitle>

              <DialogDescription className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground sm:text-sm">
                Create and organize a patient's clinical treatment plan.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* FORM */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
          <TreatmentPlanForm patients={patients} onSuccess={handleSuccess} />
        </div>

        {/* FOOTER */}
        <DialogFooter className="shrink-0 border-t border-border bg-card px-5 py-3 sm:px-7 sm:py-4">
          <div className="flex w-full items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-10 rounded-xl px-4 text-sm font-medium"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form="treatment-plan-form"
              className="h-10 rounded-xl px-5 text-sm font-semibold shadow-sm"
            >
              <FilePlus2 className="mr-2 h-4 w-4" strokeWidth={2} />
              Create Treatment Plan
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}