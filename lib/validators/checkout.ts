import { z } from "zod";
import { normalizePhone } from "@/lib/phone";

// Also used as maxLength on the inputs. Very long text breaks the admin tables.
export const LIMITS = { name: 100, email: 254, address: 500, notes: 500 };

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(1, "Enter your full name").max(LIMITS.name, `Use ${LIMITS.name} characters or fewer`),
  customerPhone: z
    .string()
    .trim()
    .refine((v) => /^01[3-9]\d{8}$/.test(normalizePhone(v)), "Enter a valid Bangladeshi mobile number"),
  customerEmail: z.string().trim().max(LIMITS.email).email("Enter a valid email").optional().or(z.literal("")),
  shippingAddress: z
    .string()
    .trim()
    .min(5, "Enter your full delivery address")
    .max(LIMITS.address, `Use ${LIMITS.address} characters or fewer`),
  districtId: z.string().min(1, "Select your district"),
  thanaId: z.string().optional(),
  specialNotes: z.string().trim().max(LIMITS.notes, `Use ${LIMITS.notes} characters or fewer`).optional(),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
