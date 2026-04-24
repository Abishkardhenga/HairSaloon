import { z } from "zod";

export const contactSubmissionSchema = z.object({
  firstName: z.string().trim().min(2, "Name is required."),
  phone: z.string().trim().regex(/^(98|97)\d{8}$/, "Enter a valid Nepali phone number."),
  interest: z.string().trim().min(1, "Select an interest."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(1000, "Message must be 1000 characters or less."),
});