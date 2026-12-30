import { api } from "@/utils/axios";
import type { RazorpaySuccessResponse } from "@/utils/razorpay";

export interface IVerifyPaymentResponse {
  success: boolean;
  message: string;
  plan: string;
  credits: number;
}

export const verifyPayment = async (
  payload: RazorpaySuccessResponse,
): Promise<IVerifyPaymentResponse> => {
  try {
    const { data } = await api.post<IVerifyPaymentResponse>(
      "/api/billing/verify",
      payload,
    );
    return data;
  } catch (error) {
    console.error("Failed to verify payment:", error);
    throw error;
  }
};
