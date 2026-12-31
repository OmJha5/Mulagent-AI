import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from "firebase/auth";
import { isAxiosError } from "axios";
import getCurrentUser from "@/features/getCurrentUser";
import { auth, googleProvider } from "@/utils/firebase";
import { api } from "@/utils/axios";
import { setUserdata } from "@/redux/userSlice";
import { useAppDispatch } from "@/redux/store";

export const LoginPopup = () => {
  const dispatch = useAppDispatch();
  const [signingIn, setSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const googleLogin = async () => {
    setSigningIn(true);
    setErrorMessage("");
    try {
      const { user } = await signInWithPopup(auth, googleProvider);
      const token = await user.getIdToken();
      await api.post("/api/auth/login", { token });

      // Confirm the browser can use the session cookie before opening the app.
      const sessionUser = await getCurrentUser();
      if (!sessionUser) {
        setErrorMessage(
          "Couldn't confirm your session. Check that cookies are enabled and try again.",
        );
        return;
      }
      dispatch(setUserdata(sessionUser));
    } catch (error) {
      if (isAxiosError(error)) {
        setErrorMessage(
          error.response
            ? "Google sign-in succeeded, but the server couldn't start your session. Please try again."
            : "Couldn't reach the login server. Check your connection and try again.",
        );
      } else {
        setErrorMessage("Google sign-in didn't finish. Please try again.");
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur">
      <div className="w-85 bg-[#13151c] border border-white/8 rounded-2xl p-7 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold text-slate-100 tracking-tight">
            Welcome to Mulagent AI
          </h2>
          <p className="text-[13px] text-slate-500">
            Please login to continue using the app.
          </p>
        </div>

        {errorMessage && (
          <p role="alert" className="text-sm text-red-300">
            {errorMessage}
          </p>
        )}
        <button
          className="w-full flex items-center justify-center gap-3 py-2.75 rounded-xl text-sm font-medium text-black/90 bg-white hover:bg-gray-200 transition-all duration-150 cursor-pointer"
          onClick={googleLogin}
          disabled={signingIn}
        >
          <FcGoogle size={15} />
          {signingIn ? "Signing in…" : "Continue With Google"}
        </button>
      </div>
    </div>
  );
};
