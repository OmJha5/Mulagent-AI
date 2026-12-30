import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { IPlan } from "@/constants/constants";

export interface BillingState {
  plans: IPlan[];
  isDrawerOpen: boolean;
  isLoadingPlans: boolean;
  isProcessingPayment: boolean;
  error: string | null;
}

const initialState: BillingState = {
  plans: [],
  isDrawerOpen: false,
  isLoadingPlans: false,
  isProcessingPayment: false,
  error: null,
};

const billingSlice = createSlice({
  name: "billing",
  initialState,
  reducers: {
    setPlans: (state, action: PayloadAction<IPlan[]>) => {
      state.plans = action.payload;
    },
    openBillingDrawer: (state) => {
      state.isDrawerOpen = true;
    },
    closeBillingDrawer: (state) => {
      state.isDrawerOpen = false;
    },
    toggleBillingDrawer: (state) => {
      state.isDrawerOpen = !state.isDrawerOpen;
    },
    setLoadingPlans: (state, action: PayloadAction<boolean>) => {
      state.isLoadingPlans = action.payload;
    },
    setProcessingPayment: (state, action: PayloadAction<boolean>) => {
      state.isProcessingPayment = action.payload;
    },
    setBillingError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setPlans,
  openBillingDrawer,
  closeBillingDrawer,
  toggleBillingDrawer,
  setLoadingPlans,
  setProcessingPayment,
  setBillingError,
} = billingSlice.actions;

export default billingSlice.reducer;
