import PatientForm from "./PatientForm";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

interface AddPatientModalProps {
  open: boolean;
  onClose: () => void;
  patient?: any;
  onSuccess?: () => void;
}

export default function AddPatientModal({
  open,
  onClose,
  patient,
  onSuccess,
}: AddPatientModalProps) {
  const isEdit = !!patient;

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
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-border
          bg-card
          p-0
          shadow-2xl
          sm:max-w-2xl
        "
      >
        {/* HEADER */}
        <DialogHeader className="shrink-0 border-b border-border px-6 py-5">
          <DialogTitle className="text-lg font-semibold tracking-tight text-foreground">
            {isEdit ? "Edit Patient" : "New Patient"}
          </DialogTitle>

          <DialogDescription className="text-sm text-muted-foreground">
            {isEdit
              ? "Update patient information and details."
              : "Add a new patient to your clinic."}
          </DialogDescription>
        </DialogHeader>

        {/* BODY */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <PatientForm
            patient={patient}
            onSuccess={() => {
              onSuccess?.();
            }}
          />
        </div>

        {/* FOOTER */}
        <DialogFooter className="shrink-0 border-t border-border bg-background px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-lg"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="patient-form"
            className="rounded-lg"
          >
            {isEdit ? "Update Patient" : "Create Patient"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}