import { api } from "@/utils/axios";
import type { IPlan } from "@/constants/constants";

export const getPlans = async (): Promise<IPlan[]> => {
  try {
    const { data } = await api.get<{ success: boolean; plans: IPlan[] }>(
      "/api/billing/plans",
    );
    return data.plans || [];
  } catch (error) {
    console.error("Failed to fetch billing plans:", error);
    return [];
  }
};
