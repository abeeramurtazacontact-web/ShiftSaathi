import { z } from "zod";
import { CITY_NAMES } from "@/lib/cities";
import { MOVE_TYPES } from "@/types";

export const citySchema = z
  .string()
  .trim()
  .refine((v) => CITY_NAMES.includes(v), {
    message: "Please select a supported city in Pakistan.",
  });

export const moveTypeSchema = z.enum(
  MOVE_TYPES as [
    "1 Bedroom",
    "2 Bedroom",
    "3 Bedroom",
    "Full House",
    "Office",
  ]
);

export const distanceBandSchema = z.enum([
  "0-40km",
  "41-150km",
  "151-450km",
  "451-900km",
  "900km+",
]);

export const monthSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be YYYY-MM.");

export const submitQuoteSchema = z.object({
  cityFrom: citySchema,
  cityTo: citySchema,
  homeSize: moveTypeSchema,
  distanceBand: distanceBandSchema.optional(),
  pricePkr: z.coerce
    .number()
    .finite()
    .int()
    .min(3000, "Price must be at least Rs 3,000.")
    .max(2000000, "Price must be Rs 2,000,000 or less."),
  month: monthSchema,
  hasLift: z.boolean().default(false),
  floors: z.coerce.number().int().min(0).max(30).default(0),
  notes: z
    .string()
    .trim()
    .max(240, "Notes must be 240 characters or fewer.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  // Anti-spam fields
  website: z.string().optional(), // honeypot
  turnstileToken: z.string().optional(),
});

export type SubmitQuoteInput = z.infer<typeof submitQuoteSchema>;

export const moverApplicationSchema = z.object({
  company: z.string().trim().min(2, "Enter your company name.").max(100),
  city: citySchema,
  services: z
    .array(
      z.enum([
        "Local shifting",
        "Intercity shifting",
        "Packing & cartons",
        "Office relocation",
        "Storage",
      ])
    )
    .min(1, "Choose at least one service.")
    .max(5),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone or WhatsApp number.")
    .max(24),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  website: z.string().optional(), // honeypot
  turnstileToken: z.string().optional(),
});

export type MoverApplicationInput = z.infer<typeof moverApplicationSchema>;

export const leadSchema = z
  .object({
    cityFrom: citySchema,
    cityTo: citySchema,
    homeSize: moveTypeSchema,
    targetMonth: monthSchema.optional(),
    consent: z.boolean(),
    contactEmail: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(120)
      .optional()
      .or(z.literal("")),
    contactPhone: z
      .string()
      .trim()
      .min(7, "Enter a valid phone number.")
      .max(24)
      .optional()
      .or(z.literal("")),
    website: z.string().optional(),
    turnstileToken: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.consent && (data.contactEmail || data.contactPhone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Personal contact details require explicit consent.",
        path: ["consent"],
      });
    }
    if (data.consent && !data.contactEmail && !data.contactPhone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide an email or phone number when opting in.",
        path: ["contactEmail"],
      });
    }
  });

export type LeadInput = z.infer<typeof leadSchema>;

export const rateCardUpdateSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  city: z.string().trim().min(1).max(60),
  vehicle: z.string().trim().min(2).max(60),
  base_pkr: z.coerce.number().int().min(0).max(500000),
  per_km_pkr: z.coerce.number().int().min(0).max(5000),
  local_base_pkr: z.coerce.number().int().min(0).max(500000),
  local_per_room_pkr: z.coerce.number().int().min(0).max(100000),
  local_per_km_pkr: z.coerce.number().int().min(0).max(5000),
  packing_per_room_pkr: z.coerce.number().int().min(0).max(100000),
  packing_per_item_pkr: z.coerce.number().int().min(0).max(50000),
  labour_base_pkr: z.coerce.number().int().min(0).max(100000),
  labour_per_room_pkr: z.coerce.number().int().min(0).max(100000),
  loading_base_pkr: z.coerce.number().int().min(0).max(100000),
  loading_per_room_pkr: z.coerce.number().int().min(0).max(100000),
  floor_charge_pkr: z.coerce.number().int().min(0).max(50000),
  insurance_rate: z.coerce.number().min(0).max(0.25),
  source: z.string().trim().min(2).max(120),
  effective_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(["active", "draft", "archived"]),
});

export const moderateQuoteSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["approved", "rejected", "pending"]),
});

export const updateApplicationStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "reviewing", "approved", "rejected"]),
});
