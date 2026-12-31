import { api } from "@/utils/axios";
import type { RazorpaySuccessResponse } from "@/utils/razorpay";

export interface IVerifyPaymentResponse {
  success: true;
  status: "paid";
  message: string;
  plan: string;
  /** Credits granted by this order. Read the remaining balance from the user session. */
  credits: number;
}

export const verifyPayment = async (
  payload: RazorpaySuccessResponse,
): Promise<IVerifyPaymentResponse> => {
  const { data } = await api.post<IVerifyPaymentResponse>(
    "/api/billing/verify",
    payload,
  );
  return data;
};
