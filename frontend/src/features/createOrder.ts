import { api } from "@/utils/axios";
import type { IPlan, PlanId } from "@/constants/constants";

export interface ICreateOrderResponse {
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

export const createOrder = async (
  plan: PlanId,
): Promise<ICreateOrderResponse> => {
  try {
    const { data } = await api.post<ICreateOrderResponse>(
      "/api/billing/create",
      { plan },
    );
    return data;
  } catch (error) {
    console.error("Failed to create billing order:", error);
    throw error;
  }
};
