import type { IVerifyPaymentResponse } from "./verifyPayment";
import { api } from "@/utils/axios";
import type { IPlan, PlanId } from "@/constants/constants";

interface CheckoutOrder {
  status: "checkout";
  success: boolean;
  order: {
    id: string;
    amount: number;
    currency: string;
    receipt?: string;
  };
  plan: IPlan;
  message?: string;
}

/** Only the "checkout" response needs a modal. A "paid" response confirms a previous attempt. */
export type ICreateOrderResponse = CheckoutOrder | IVerifyPaymentResponse;

export const createOrder = async (plan: PlanId) => {
  const { data } = await api.post<ICreateOrderResponse>("/api/billing/create", {
    plan,
  });
  return data;
};
