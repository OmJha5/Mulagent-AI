import express from "express";
import {
  createOrder,
  getPlans,
  paymentWebhook,
  verifyPayment,
} from "../controllers/billing.controller.ts";

const router = express.Router();

router.get("/plans", getPlans);
// Register the webhook before express.json() consumes the signed request body.
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  paymentWebhook,
);
router.use(express.json());
router.post("/create", createOrder);
router.post("/verify", verifyPayment);

export default router;
