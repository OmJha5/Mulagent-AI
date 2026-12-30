import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface UserData {
  userId: string;
  name: string;
  email: string;
  avatar: string;
  plan?: string;
  credits?: number;
  totalCredits?: number;
  planExpiresAt?: string | Date | null;
}

interface UserState {
  userData: UserData | null;
}

const initialState: UserState = {
  userData: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserdata: (state, action: PayloadAction<UserData | null>) => {
      state.userData = action.payload;
    },
    updateUserCredits: (
      state,
      action: PayloadAction<{
        plan?: string;
        credits?: number;
        totalCredits?: number;
        planExpiresAt?: string | Date | null;
      }>,
    ) => {
      if (state.userData) {
        if (action.payload.plan !== undefined) {
          state.userData.plan = action.payload.plan;
        }
        if (action.payload.credits !== undefined) {
          state.userData.credits = action.payload.credits;
        }
        if (action.payload.totalCredits !== undefined) {
          state.userData.totalCredits = action.payload.totalCredits;
        }
        if (action.payload.planExpiresAt !== undefined) {
          state.userData.planExpiresAt = action.payload.planExpiresAt;
        }
      }
    },
  },
});

export const { setUserdata, updateUserCredits } = userSlice.actions;
export default userSlice.reducer;
