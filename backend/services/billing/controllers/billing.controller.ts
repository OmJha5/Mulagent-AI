import crypto from "node:crypto";
import axios from "axios";
import { type Request, type Response } from "express";
import { razorpay } from "../config/razorpay.ts";
import { billingConfig, PLANS } from "../constants/constants.ts";
import { Payment, type IPayment } from "../models/payment.model.ts";
import {
  capturedPaymentSchema,
  createOrderSchema,
  signatureSchema,
  verifyPaymentSchema,
  webhookSchema,
} from "../validators/billing.validator.ts";

const fail = (res: Response, status: number, message: string) =>
  res.status(status).json({ success: false, message });

// The catalog and MongoDB store rupees. Razorpay reports INR amounts in paise.
const toPaise = (rupees: number) => Math.round(rupees * 100);

// Checkout signs the order and payment IDs. Webhooks sign the raw request body.
function validSignature(
  body: string | Buffer,
  signature: string,
  secret: string,
) {
  const expected = crypto.createHmac("sha256", secret).update(body).digest();
  return crypto.timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

export const getPlans = (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    plans: Object.values(PLANS),
  });
};

export const createOrder = async (req: Request, res: Response) => {
  const userId = req.get("x-user-id");
  if (!userId) return fail(res, 401, "Sign in to create an order.");

  const input = createOrderSchema.safeParse(req.body);
  if (!input.success) return fail(res, 400, "Select a valid paid plan.");

  const plan = PLANS[input.data.plan];
  // Match the original terms so a price or credit change starts a fresh order.
  const purchase = {
    userId,
    amount: plan.amount,
    credits: plan.credits,
    plan: plan.id,
    currency: billingConfig.currency,
  };

  try {
    const existing = await Payment.findOne({
      ...purchase,
      status: "created",
      createdAt: {
        $gte: new Date(Date.now() - billingConfig.orderReuseWindowMs),
      },
    }).sort({ createdAt: -1 });

    if (existing) {
      // Local status can lag behind Razorpay if the browser closed during checkout.
      const order = await razorpay.orders.fetch(existing.orderId);
      if (
        order.id !== existing.orderId ||
        Number(order.amount) !== toPaise(plan.amount) ||
        order.currency !== purchase.currency
      ) {
        return fail(res, 409, "Order details do not match the selected plan.");
      }

      if (order.status === "created") {
        return res.json({ success: true, status: "checkout", order, plan });
      }

      const { items } = await razorpay.orders.fetchPayments(order.id);
      const captured = items.find((item) => item.status === "captured");
      if (captured) {
        return await completePayment(res, existing, captured.id, captured);
      }
      // An authorized attempt may still settle. Reopen only after every attempt failed.
      if (
        order.status === "attempted" &&
        items.length > 0 &&
        items.every((item) => item.status === "failed")
      ) {
        return res.json({ success: true, status: "checkout", order, plan });
      }
      return fail(
        res,
        409,
        "Your previous payment is still processing. Please check your balance before paying again.",
      );
    }

    const order = await razorpay.orders.create({
      amount: toPaise(plan.amount),
      currency: purchase.currency,
      receipt: `${billingConfig.defaultReceiptPrefix}-${Date.now()}`,
    });
    await Payment.create({ ...purchase, orderId: order.id, status: "created" });
    return res.json({ success: true, status: "checkout", order, plan });
  } catch {
    return fail(res, 502, "Could not check or create your payment order.");
  }
};

interface PaymentDetails {
  id: string;
  order_id: string | null;
  amount: string | number;
  currency: string;
  status: string;
}

/**
 * Confirm capture and grant the credits recorded when the order was created.
 * Checkout, webhook delivery and recovery can each reach this function.
 * Auth uses the order ID to recognize retries if Billing loses the response.
 */
async function completePayment(
  res: Response,
  payment: IPayment,
  paymentId: string,
  details?: PaymentDetails,
) {
  if (payment.paymentId && payment.paymentId !== paymentId) {
    return fail(res, 409, "A different payment is recorded for this order.");
  }

  if (payment.status !== "paid") {
    // Only the signed webhook and server-side order lookup supply payment details.
    // The browser callback supplies IDs, so fetch the capture status from Razorpay.
    const captured = details ?? (await razorpay.payments.fetch(paymentId));
    if (
      captured.id !== paymentId ||
      captured.order_id !== payment.orderId ||
      Number(captured.amount) !== toPaise(payment.amount) ||
      captured.currency !== payment.currency
    ) {
      return fail(res, 400, "Payment details do not match the order.");
    }
    if (captured.status !== "captured") {
      return fail(
        res,
        409,
        "Payment capture is not confirmed. Check your balance before paying again.",
      );
    }

    const { AUTH_SERVICE_URL, INTERNAL_SERVICE_SECRET } = process.env;
    if (!AUTH_SERVICE_URL || !INTERNAL_SERVICE_SECRET) {
      return fail(res, 503, "Credit service is unavailable.");
    }

    const { data } = await axios.post(
      `${AUTH_SERVICE_URL}/update-plan`,
      {
        userId: payment.userId,
        orderId: payment.orderId,
        plan: payment.plan,
        credits: payment.credits,
      },
      {
        headers: {
          [billingConfig.internalSecretHeader]: INTERNAL_SERVICE_SECRET,
        },
      },
    );
    if (!data?.success) return fail(res, 502, "Credit update not confirmed.");

    // Leave the order retryable until Auth acknowledges the grant.
    payment.paymentId = paymentId;
    payment.status = "paid";
    await payment.save();
  }

  return res.json({
    success: true,
    status: "paid",
    message: "Payment verified and credits added successfully",
    plan: payment.plan,
    credits: payment.credits,
  });
}

export const verifyPayment = async (req: Request, res: Response) => {
  const userId = req.get("x-user-id");
  if (!userId) return fail(res, 401, "Sign in to verify your payment.");

  const input = verifyPaymentSchema.safeParse(req.body);
  if (!input.success)
    return fail(res, 400, "Invalid payment verification details.");
  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = input.data;

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return fail(res, 503, "Payment verification is unavailable.");

  try {
    // Bind the callback to the signed-in user's order before checking its signature.
    const payment = await Payment.findOne({ orderId, userId });
    if (!payment) return fail(res, 404, "Order not found.");
    if (!validSignature(`${payment.orderId}|${paymentId}`, signature, secret)) {
      return fail(res, 400, "Invalid payment signature.");
    }
    return await completePayment(res, payment, paymentId);
  } catch {
    return fail(
      res,
      502,
      "Could not confirm your payment. Check your balance before paying again.",
    );
  }
};

export const paymentWebhook = async (req: Request, res: Response) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return fail(res, 503, "Webhook is not configured.");

  // Verify before parsing. Re-serializing JSON can change whitespace in the signed bytes.
  const signature = signatureSchema.safeParse(req.get("x-razorpay-signature"));
  if (
    !Buffer.isBuffer(req.body) ||
    !signature.success ||
    !validSignature(req.body, signature.data, secret)
  ) {
    return fail(res, 400, "Invalid webhook signature.");
  }

  let body: unknown;
  try {
    body = JSON.parse(req.body.toString("utf8"));
  } catch {
    return fail(res, 400, "Invalid webhook JSON.");
  }

  // Acknowledge unrelated events without requiring a payment payload.
  const event = webhookSchema.safeParse(body);
  if (!event.success) return fail(res, 400, "Invalid webhook event.");
  if (event.data.event !== "payment.captured") return res.sendStatus(204);

  const input = capturedPaymentSchema.safeParse(body);
  if (!input.success) return fail(res, 400, "Invalid captured payment.");
  const captured = input.data.payload.payment.entity;
  if (!captured.order_id) return res.sendStatus(204);

  try {
    const payment = await Payment.findOne({ orderId: captured.order_id });
    if (!payment) return res.sendStatus(204);
    return await completePayment(res, payment, captured.id, captured);
  } catch {
    return fail(res, 502, "Could not process payment notification.");
  }
};
