import mongoose, { type Document } from "mongoose";
import {
  allowedPlans,
  authConfig,
  type AllowedPlan,
} from "../constants/constants.ts";

export interface IUser extends Document {
  firebaseUid: string;
  name: string;
  email?: string;
  avatar?: string;

  plan: AllowedPlan;
  credits: number;
  totalCredits: number;
  creditedOrderIds: string[];
  planExpiresAt?: Date | null;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    firebaseUid: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    email: { type: String, default: "" },
    avatar: { type: String, default: "" },

    plan: {
      type: String,
      enum: allowedPlans,
      default: authConfig.defaultPlan,
    },
    // Agent usage reduces credits. totalCredits tracks all grants, including free credits.
    credits: { type: Number, default: authConfig.defaultCredits },
    totalCredits: { type: Number, default: authConfig.defaultCredits },
    // Keep the order history available for grant checks but out of normal profile queries.
    creditedOrderIds: { type: [String], default: [], select: false },
    planExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>("User", userSchema);
