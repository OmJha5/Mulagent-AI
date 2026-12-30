import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import userReducer from "./userSlice.ts";
import conversationReducer from "./conversationSlice.ts";
import messageReducer from "./messageSlice.ts";
import billingReducer from "./billingSlice.ts";

export const store = configureStore({
  reducer: {
    user: userReducer,
    conversation: conversationReducer,
    messages: messageReducer,
    billing: billingReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
