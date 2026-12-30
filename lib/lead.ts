import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js/max";
import { services } from "./services";

export function normalizePhone(input: string) {
  const phone = input.replace(/[ ().-]/g, "");
  if (/^(?:\+91)?[6-9]\d{9}$/.test(phone)) return "+91" + phone.slice(-10);
  if (!/^\+(?!91)[1-9]\d{5,14}$/.test(phone)) return null;
  const parsed = parsePhoneNumberFromString(phone);
  return parsed?.isValid() && parsed.number === phone ? phone : null;
}
const campaign = z
  .string()
  .trim()
  .max(160)
  .optional()
  .transform((s) => s || null);
export const leadSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Enter your name.")
      .max(100)
      .regex(/^[^\p{Cc}]+$/u, "Enter your name on one line."),
    phone: z
      .string()
      .max(32)
      .transform(normalizePhone)
      .pipe(
        z.string({
          error: "Enter a valid mobile number with the correct country code.",
        }),
      ),
    requirement: z.enum([...services.map((s) => s.name), "Other"], {
      error: "Choose a service.",
    }),
    other_details: z.string().trim().max(240).optional(),
    source_page: z
      .string()
      .max(256)
      .regex(/^\/[a-z0-9/-]*$/i),
    utm_source: campaign,
    utm_medium: campaign,
    utm_campaign: campaign,
    company_url: z.literal("").optional(),
  })
  .strict()
  .refine((v) => v.requirement !== "Other" || !!v.other_details, {
    path: ["other_details"],
    message: "Tell us briefly what you need.",
  })
  .transform((v) => ({
    ...v,
    company_url: undefined,
    other_details: v.requirement === "Other" ? v.other_details : null,
  }));
