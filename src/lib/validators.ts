import { z } from "zod";

export const addPatientSchema = z.object({
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  gender: z.enum(["male", "female", "other"]).optional(),
  source: z.enum(["walk_in", "appointment"]),
});

export const appointmentSchema = z.object({
  patient_id: z.string().uuid(),
  appointment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  slot_time: z.string().optional(),
  notes: z.string().optional(),
});

export const paymentSchema = z.object({
  patient_id: z.string().uuid(),
  queue_entry_id: z.string().uuid().optional(),
  amount: z.number().positive("Amount must be positive"),
  mode: z.enum(["cash", "upi", "card", "online"]),
});

export type AddPatientInput = z.infer<typeof addPatientSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
