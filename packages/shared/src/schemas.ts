import { z } from "zod";
import { TIERS, BILLING_INTERVALS } from "./types";

export const phoneSchema = z
  .string()
  .regex(/^\+[1-9]\d{6,14}$/, "Phone must be in E.164 format, e.g. +15551234567");

export const requestOtpSchema = z.object({
  phone: phoneSchema,
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  token: z.string().min(4),
});

export const createCheckoutSessionSchema = z.object({
  tier: z.enum(TIERS),
  interval: z.enum(BILLING_INTERVALS),
});

export type CreateCheckoutSessionInput = z.infer<typeof createCheckoutSessionSchema>;

export const changePlanSchema = z.object({
  tier: z.enum(TIERS),
  interval: z.enum(BILLING_INTERVALS),
});

export type ChangePlanInput = z.infer<typeof changePlanSchema>;

export const cancelSubscriptionSchema = z.object({
  cancel_at_period_end: z.boolean(),
});

export type CancelSubscriptionInput = z.infer<typeof cancelSubscriptionSchema>;

export const createGiftSchema = z.object({
  recipient_name: z.string().min(1),
  recipient_contact: z.string().min(3),
  occasion: z.string().optional(),
  tier: z.enum(TIERS).optional(),
  target_amount: z.number().positive(),
  venue_lock: z.string().uuid().optional(),
  deadline: z.string().datetime().optional(),
  message: z.string().optional(),
});

export type CreateGiftInput = z.infer<typeof createGiftSchema>;

export const createGiftContributionSchema = z.object({
  gift_id: z.string().uuid(),
  amount: z.number().positive(),
  contributor_name: z.string().optional(),
  note: z.string().optional(),
});

export type CreateGiftContributionInput = z.infer<typeof createGiftContributionSchema>;
