
import {
  User,
  Phone,
  Mail,
  CalendarDays,
  MapPin,
} from "lucide-react";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  patientSchema,
  type PatientFormData,
} from "@/validations/patient";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import api from "@/lib/api";

interface PatientFormProps {
  patient?: PatientFormData;
  onSuccess?: () => void;
}

export default function PatientForm({
  patient,
  onSuccess,
}: PatientFormProps) {
  const form = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),

    defaultValues: {
      first_name: "",
      last_name: "",
      phone: "",
      email: "",
      gender: undefined,
      birth_date: "",
      address: "",
    },
  });

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (patient) {
      form.reset(patient);
    } else {
      form.reset({
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
        gender: undefined,
        birth_date: "",
        address: "",
      });
    }
  }, [patient, form]);

  async function onSubmit(
    values: PatientFormData
  ) {
    try {
      if (patient?.id) {
        await api.put(
          `/patients/${patient.id}`,
          values
        );
      } else {
        await api.post(
          "/patients",
          values
        );
      }

      reset();
      onSuccess?.();
    } catch (error: any) {
      console.error(
        "Failed to save patient:",
        error
      );
    }
  }

  return (
    <Form {...form}>
      <form
        id="patient-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-8"
      >
        {/* =====================================================
            PERSONAL INFORMATION
        ====================================================== */}

        <section>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">
              Personal Information
            </h3>

            <p className="mt-1 text-xs text-muted-foreground">
              Basic information about the patient.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* FIRST NAME */}
            <FormField
              control={control}
              name="first_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    First Name
                  </FormLabel>

                  <FormControl>
                    <div className="relative">
                      <User
                        className="
                          pointer-events-none
                          absolute
                          left-3
                          top-1/2
                          h-4
                          w-4
                          -translate-y-1/2
                          text-muted-foreground
                        "
                      />

                      <Input
                        {...field}
                        placeholder="John"
                        className="
                          h-10
                          rounded-xl
                          border-border
                          bg-background
                          pl-10
                          transition-colors
                          focus-visible:ring-primary/20
                        "
                      />
                    </div>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* LAST NAME */}
            <FormField
              control={control}
              name="last_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Last Name
                  </FormLabel>

                  <FormControl>
                    <div className="relative">
                      <User
                        className="
                          pointer-events-none
                          absolute
                          left-3
                          top-1/2
                          h-4
                          w-4
                          -translate-y-1/2
                          text-muted-foreground
                        "
                      />

                      <Input
                        {...field}
                        placeholder="Doe"
                        className="
                          h-10
                          rounded-xl
                          border-border
                          bg-background
                          pl-10
                          transition-colors
                          focus-visible:ring-primary/20
                        "
                      />
                    </div>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* PHONE */}
            <FormField
              control={control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Phone
                  </FormLabel>

                  <FormControl>
                    <div className="relative">
                      <Phone
                        className="
                          pointer-events-none
                          absolute
                          left-3
                          top-1/2
                          h-4
                          w-4
                          -translate-y-1/2
                          text-muted-foreground
                        "
                      />

                      <Input
                        {...field}
                        placeholder="+212..."
                        className="
                          h-10
                          rounded-xl
                          border-border
                          bg-background
                          pl-10
                          transition-colors
                          focus-visible:ring-primary/20
                        "
                      />
                    </div>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* EMAIL */}
            <FormField
              control={control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Email
                  </FormLabel>

                  <FormControl>
                    <div className="relative">
                      <Mail
                        className="
                          pointer-events-none
                          absolute
                          left-3
                          top-1/2
                          h-4
                          w-4
                          -translate-y-1/2
                          text-muted-foreground
                        "
                      />

                      <Input
                        {...field}
                        type="email"
                        placeholder="john@email.com"
                        className="
                          h-10
                          rounded-xl
                          border-border
                          bg-background
                          pl-10
                          transition-colors
                          focus-visible:ring-primary/20
                        "
                      />
                    </div>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* DATE OF BIRTH */}
            <FormField
              control={control}
              name="birth_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Date of Birth
                  </FormLabel>

                  <FormControl>
                    <div className="relative">
                      <CalendarDays
                        className="
                          pointer-events-none
                          absolute
                          left-3
                          top-1/2
                          h-4
                          w-4
                          -translate-y-1/2
                          text-muted-foreground
                        "
                      />

                      <Input
                        {...field}
                        type="date"
                        className="
                          h-10
                          rounded-xl
                          border-border
                          bg-background
                          pl-10
                          transition-colors
                          focus-visible:ring-primary/20
                        "
                      />
                    </div>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* GENDER */}
            <FormField
              control={control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Gender
                  </FormLabel>

                  <Select
                    value={field.value ?? ""}
                    onValueChange={
                      field.onChange
                    }
                  >
                    <FormControl>
                      <SelectTrigger
                        className="
                          h-10
                          rounded-xl
                          border-border
                          bg-background
                          focus:ring-primary/20
                        "
                      >
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      <SelectItem value="male">
                        Male
                      </SelectItem>

                      <SelectItem value="female">
                        Female
                      </SelectItem>

                      <SelectItem value="other">
                        Other
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </section>

        {/* =====================================================
            ADDRESS
        ====================================================== */}

        <section className="border-t border-border pt-6">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">
              Address
            </h3>

            <p className="mt-1 text-xs text-muted-foreground">
              Patient's residential address.
            </p>
          </div>

          <FormField
            control={control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <MapPin
                      className="
                        pointer-events-none
                        absolute
                        left-3
                        top-4
                        h-4
                        w-4
                        text-muted-foreground
                      "
                    />

                    <Textarea
                      {...field}
                      rows={3}
                      placeholder="Patient address..."
                      className="
                        min-h-[96px]
                        resize-none
                        rounded-xl
                        border-border
                        bg-background
                        pl-10
                        transition-colors
                        focus-visible:ring-primary/20
                      "
                    />
                  </div>
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        </section>

        {/* SUBMIT STATE */}
        {isSubmitting && (
          <p className="text-center text-xs text-muted-foreground">
            Saving patient...
          </p>
        )}
      </form>
    </Form>
  );
}
