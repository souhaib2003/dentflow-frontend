import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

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
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="flex max-h-[90vh] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl p-0">
        <DialogHeader className="shrink-0 px-6 pb-2 pt-6 text-left">
          <DialogTitle className="text-lg font-semibold">
            Add procedure
          </DialogTitle>
          <DialogDescription className="truncate pr-6">
            {patientName || `Patient #${patientId}`},{" "}
            {planTitle || `Plan #${treatmentPlanId}`}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          <TreatmentForm
            patientId={patientId}
            treatmentPlanId={treatmentPlanId}
            onSuccess={handleSuccess}
          />
        </div>

        <DialogFooter className="shrink-0 gap-2 border-t border-border px-6 py-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="treatment-form">
            Add procedure
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}