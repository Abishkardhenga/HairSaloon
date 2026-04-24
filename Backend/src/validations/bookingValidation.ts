import { z } from "zod";

const phoneSchema = z.string().trim().regex(/^(98|97)\d{8}$/, "Enter a valid Nepali phone number.");

export const appointmentSubmissionSchema = z.object({
  service: z.string().trim().optional(),
  selectedService: z.string().trim().optional(),
  classicHaircutVariant: z.string().trim().optional(),
  priceNpr: z.number().int().positive().optional(),
  serviceCategory: z.enum(["BARBERSHOP", "ACADEMY"]).optional(),
  notes: z.string().trim().max(500).optional(),
  specialRequests: z.string().trim().max(500).optional(),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format."),
  timeSlot: z.string().trim().optional(),
  time: z.string().trim().optional(),
  customerName: z.string().trim().optional(),
  fullName: z.string().trim().optional(),
  phone: phoneSchema,
  email: z.string().trim().email().or(z.literal("")).optional(),
});

export type AppointmentSubmissionInput = z.infer<typeof appointmentSubmissionSchema>;

export interface NormalizedAppointmentInput {
  service: string;
  classicHaircutVariant?: string;
  priceNpr?: number;
  serviceCategory: "BARBERSHOP" | "ACADEMY";
  notes?: string;
  date: string;
  timeSlot: string;
  customerName: string;
  phone: string;
  email?: string;
}

function inferServiceCategory(service: string) {
  return /course|academy|training/i.test(service) ? "ACADEMY" : "BARBERSHOP";
}

function cleanOptionalValue(value: string | undefined) {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function normalizeAppointmentInput(input: AppointmentSubmissionInput): NormalizedAppointmentInput {
  const service = cleanOptionalValue(input.service) ?? cleanOptionalValue(input.selectedService);
  const timeSlot = cleanOptionalValue(input.timeSlot) ?? cleanOptionalValue(input.time);
  const customerName = cleanOptionalValue(input.customerName) ?? cleanOptionalValue(input.fullName);
  const notes = cleanOptionalValue(input.notes) ?? cleanOptionalValue(input.specialRequests);
  const classicHaircutVariant = cleanOptionalValue(input.classicHaircutVariant);

  if (!service) {
    throw new Error("Service is required");
  }

  if (!timeSlot) {
    throw new Error("Time slot is required");
  }

  if (!customerName) {
    throw new Error("Customer name is required");
  }

  if (service === "Classic Haircut" && !classicHaircutVariant) {
    throw new Error("Classic haircut type is required");
  }

  return {
    service,
    classicHaircutVariant,
    priceNpr: input.priceNpr,
    serviceCategory: input.serviceCategory ?? inferServiceCategory(service),
    notes,
    date: input.date,
    timeSlot,
    customerName,
    phone: input.phone,
    email: cleanOptionalValue(input.email),
  };
}