import { z } from "zod";
import { allowedPlans } from "../constants/constants.ts";

const orderId = z.string().trim().min(1);
const paymentId = z.string().trim().min(1);
// Exactly 64 hex digits decode to the 32 bytes required for the SHA-256 comparison.
export const signatureSchema = z.string().regex(/^[a-f0-9]{64}$/);

export const createOrderSchema = z.object({
  plan: z.enum(allowedPlans).exclude(["free"]),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: orderId,
  razorpay_payment_id: paymentId,
  razorpay_signature: signatureSchema,
});

// Only payment.captured events need to satisfy the nested payment schema.
export const webhookSchema = z.object({ event: z.string().min(1) });

export const capturedPaymentSchema = z.object({
  payload: z.object({
    payment: z.object({
      entity: z.object({
        id: paymentId,
        order_id: orderId.nullable(),
        amount: z.number().int().positive(),
        currency: z.string().min(1),
        status: z.literal("captured"),
      }),
    }),
  }),
});
