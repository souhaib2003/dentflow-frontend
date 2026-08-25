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

import type { CalendarAppointment } from "@/components/appointments/AppointmentCalendar";

type DeleteAppointmentDialogProps = {
  open: boolean;
  appointment: CalendarAppointment | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function DeleteAppointmentDialog({
  open,
  appointment,
  onClose,
  onSuccess,
}: DeleteAppointmentDialogProps) {
  const handleDelete = async () => {
    if (!appointment) {
      return;
    }

    try {
      await axios.delete(
        `/appointments/${appointment.id}`
      );

      // مهم:
      // غير من بعد ما ينجح DELETE
      // نعلم Calendar أن العملية نجحات
      onSuccess();

      // نسد popup
      onClose();
    } catch (error) {
      console.error(
        "Failed to delete appointment:",
        error
      );

      alert(
        "Failed to delete appointment."
      );
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          onClose();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete Appointment
          </AlertDialogTitle>

          <AlertDialogDescription>
            Are you sure you want to delete the
            appointment for{" "}

            <span className="font-semibold text-foreground">
              {appointment?.patient ?? "this patient"}
            </span>
            ?

            <br />

            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}