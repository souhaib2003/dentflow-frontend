import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import axios from "@/lib/api";
import type { AppointmentDetails } from "@/components/appointments/AppointmentDrawer";

type CancelAppointmentDialogProps = {
  open: boolean;
  appointment: AppointmentDetails | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function CancelAppointmentDialog({
  open,
  appointment,
  onClose,
  onSuccess,
}: CancelAppointmentDialogProps) {
  if (!appointment) {
    return null;
  }

  const handleCancel = async () => {
    try {
      await axios.patch(
        `/appointments/${appointment.id}`,
        {
          status: "cancelled",
        }
      );

      onSuccess();
      onClose();
    } catch (error) {
      console.error(
        "Failed to cancel appointment:",
        error
      );
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Cancel Appointment
          </AlertDialogTitle>

          <AlertDialogDescription>
            Are you sure you want to cancel the appointment
            for{" "}
            <span className="font-semibold text-foreground">
              {appointment.patient}
            </span>
            ?

            <br />

            The appointment will be marked as cancelled.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>
            Keep Appointment
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={handleCancel}
            className="bg-red-600 hover:bg-red-700"
          >
            Cancel Appointment
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}