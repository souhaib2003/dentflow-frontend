import { z } from "zod";

export const patientSchema = z.object({
  id: z.number().optional(),

  first_name: z
    .string()
    .trim()
    .min(1, "First name is required"),

  last_name: z
    .string()
    .trim()
    .min(1, "Last name is required"),

  phone: z.string().optional(),

  email: z
    .string()
    .email("Invalid email address")
    .or(z.literal(""))
    .optional(),

  gender: z
    .enum(["male", "female", "other"])
    .optional(),

  birth_date: z.string().optional(),

  address: z.string().optional(),
});

export type PatientFormData = z.infer<typeof patientSchema>;