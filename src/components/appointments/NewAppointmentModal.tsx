import AppointmentForm from "./AppointmentForm";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

interface NewAppointmentModalProps {
  open: boolean;
  onClose: () => void;
  appointment?: any;
  onSuccess?: () => void;
}

export default function NewAppointmentModal({
  open,
  onClose,
  appointment,
  onSuccess,
}: NewAppointmentModalProps) {
  const isEdit = !!appointment;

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
          w-[calc(100%-2rem)]
          flex-col
          overflow-hidden
          rounded-2xl
          border-border
          bg-card
          p-0
          shadow-xl
          sm:max-w-2xl
        "
      >
        {/* HEADER */}
        <DialogHeader className="shrink-0 border-b border-border px-6 py-5">
          <div className="min-w-0 pr-8">
            <DialogTitle className="text-lg font-semibold tracking-tight text-foreground">
              {isEdit
                ? "Edit Appointment"
                : "New Appointment"}
            </DialogTitle>

            <DialogDescription className="mt-1 text-xs leading-5 text-muted-foreground">
              {isEdit
                ? "Update appointment information."
                : "Schedule a new appointment for your clinic."}
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* BODY */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <AppointmentForm
            appointment={appointment}
            onSuccess={() => {
              onSuccess?.();
            }}
          />
        </div>

        {/* FOOTER */}
        <DialogFooter className="shrink-0 border-t border-border bg-background/80 px-6 py-4 backdrop-blur-sm">
          <div className="flex w-full items-center justify-end gap-2">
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
              form="appointment-form"
              className="rounded-lg shadow-sm"
            >
              {isEdit
                ? "Update Appointment"
                : "Create Appointment"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}