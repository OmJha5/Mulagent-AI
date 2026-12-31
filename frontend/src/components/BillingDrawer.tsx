import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Coins, Crown, Loader2, Sparkles, X, Zap } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { closeBillingDrawer } from "@/redux/billingSlice";
import { updateUserCredits } from "@/redux/userSlice";
import { createOrder } from "@/features/createOrder";
import { verifyPayment } from "@/features/verifyPayment";
import getCurrentUser from "@/features/getCurrentUser";
import {
  billingDrawerMotionConfig,
  defaultPlans,
  planTierOrder,
  type PlanId,
} from "@/constants/constants";
import {
  loadRazorpayScript,
  type RazorpayOptions,
  type RazorpaySuccessResponse,
} from "@/utils/razorpay";

export const BillingDrawer: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isDrawerOpen, plans: apiPlans } = useAppSelector(
    (state) => state.billing,
  );
  const { userData } = useAppSelector((state) => state.user);

  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Use API plans if loaded, otherwise fallback to predefined defaults
  const plans = apiPlans && apiPlans.length > 0 ? apiPlans : defaultPlans;

  const currentPlanId = (userData?.plan || "free").toLowerCase();
  const currentTier = planTierOrder[currentPlanId] ?? 0;
  const currentCredits = userData?.credits ?? 0;
  const totalCredits =
    userData?.totalCredits ?? (currentPlanId === "free" ? 100 : 500);

  const creditsPercent = Math.min(
    100,
    Math.max(0, Math.round((currentCredits / (totalCredits || 1)) * 100)),
  );

  const handleClose = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    dispatch(closeBillingDrawer());
  };

  const handleUpgrade = async (planId: PlanId) => {
    if (!userData) {
      setErrorMessage("Please login to purchase a subscription plan.");
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setProcessingPlanId(planId);

    try {
      // 1. Create order on backend
      const data = await createOrder(planId);
      if (!data?.order) {
        throw new Error(data?.message || "Failed to initialize payment order.");
      }

      // 2. Ensure Razorpay checkout script is loaded
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded || !window.Razorpay) {
        throw new Error(
          "Razorpay SDK failed to load. Please check your internet connection.",
        );
      }

      const razorpayKey =
        import.meta.env.VITE_RAZORPAY_KEY_ID || "your_razorpay_key_id";

      // 3. Configure Razorpay options
      const options: RazorpayOptions = {
        key: razorpayKey,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "Mulagent AI",
        description: `${data.plan.name} Plan (${data.plan.credits} Credits)`,
        order_id: data.order.id,
        prefill: {
          name: userData.name,
          email: userData.email,
        },
        theme: {
          color: "#4f46e5",
        },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            setProcessingPlanId(planId);
            const verifyRes = await verifyPayment(response);
            if (verifyRes.success) {
              setSuccessMessage(
                `Payment successful! Upgraded to ${verifyRes.plan.toUpperCase()} with ${verifyRes.credits} credits.`,
              );

              // Update Redux state immediately
              dispatch(
                updateUserCredits({
                  plan: verifyRes.plan,
                  credits: verifyRes.credits,
                }),
              );

              // Refetch latest user session to guarantee full database/Redis sync
              const refreshedUser = await getCurrentUser();
              if (refreshedUser) {
                dispatch(updateUserCredits(refreshedUser));
              }

              // Auto-dismiss after 2.5 seconds
              setTimeout(() => {
                handleClose();
              }, 2500);
            }
          } catch (verifyError) {
            console.error("Payment verification error:", verifyError);
            setErrorMessage(
              verifyError instanceof Error
                ? verifyError.message
                : "Payment verification failed. Please contact support.",
            );
          } finally {
            setProcessingPlanId(null);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingPlanId(null);
          },
        },
      };

      // 4. Open Razorpay checkout modal
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Order creation failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while starting checkout.",
      );
      setProcessingPlanId(null);
    }
  };

  const getPlanBadge = (planId: string, planTier: number) => {
    if (planTier === currentTier) {
      return (
        <span className="px-2 py-0.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
          Current Plan
        </span>
      );
    }
    if (planTier < currentTier) {
      return (
        <span className="px-2 py-0.5 text-[11px] font-medium text-zinc-400 bg-zinc-800/80 border border-zinc-700/50 rounded-full">
          Included
        </span>
      );
    }
    if (planId === "pro") {
      return (
        <span className="px-2 py-0.5 text-[11px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center gap-1">
          <Sparkles size={11} /> Best Value
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 text-[11px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
        Popular
      </span>
    );
  };

  const renderPlanButton = (plan: (typeof plans)[number], planTier: number) => {
    const isCurrent = planTier === currentTier;
    const isLowerTier = planTier < currentTier;
    const isProcessing = processingPlanId === plan.id;

    if (isCurrent) {
      return (
        <button
          disabled
          className="w-full py-2.5 px-4 rounded-xl text-sm font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center justify-center gap-1.5 cursor-default"
        >
          <Check size={16} /> Active Plan
        </button>
      );
    }

    if (isLowerTier) {
      return (
        <button
          disabled
          className="w-full py-2.5 px-4 rounded-xl text-sm font-medium bg-zinc-800/50 border border-zinc-800 text-zinc-500 cursor-not-allowed"
        >
          Included in Plan
        </button>
      );
    }

    return (
      <button
        onClick={() => handleUpgrade(plan.id)}
        disabled={processingPlanId !== null}
        className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition shadow-lg shadow-indigo-600/20 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
      >
        {isProcessing ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Zap size={15} />
            Upgrade to {plan.name}
          </>
        )}
      </button>
    );
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black z-40 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: billingDrawerMotionConfig.duration }}
            className="fixed right-0 top-0 z-50 h-screen w-full sm:w-[420px] bg-[#0f1117] border-l border-zinc-800/80 shadow-2xl flex flex-col overflow-hidden text-zinc-100"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-zinc-800/80 bg-[#0d0f14]/80 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Coins size={18} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">
                    Billing & Subscription
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Manage your credits and plan
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-8 h-8 rounded-lg bg-zinc-800/60 hover:bg-zinc-700/80 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Alert Banners */}
            {errorMessage && (
              <div className="mx-5 mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {errorMessage}
              </div>
            )}
            {successMessage && (
              <div className="mx-5 mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                <Check size={16} className="text-emerald-400 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 [scrollbar-width:thin]">
              {/* Current Status Card */}
              <div className="rounded-2xl bg-linear-to-b from-zinc-800/40 to-zinc-900/60 border border-zinc-800 p-5 shadow-inner">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Active Subscription
                    </span>
                    <h3 className="text-xl font-bold text-white mt-0.5 capitalize flex items-center gap-2">
                      {currentPlanId} Plan
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Crown size={20} />
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-zinc-800/60">
                  <div className="flex justify-between items-center text-xs text-zinc-400 mb-2">
                    <span className="font-medium">Remaining Credits</span>
                    <span className="font-semibold text-zinc-200">
                      {currentCredits} / {totalCredits}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-indigo-500 to-violet-500 transition-all duration-500 rounded-full"
                      style={{ width: `${creditsPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center mt-2 text-[11px] text-zinc-500">
                    <span>{creditsPercent}% available</span>
                    <span>1 credit = 1 standard message</span>
                  </div>
                </div>
              </div>

              {/* Plans Section Header */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Available Plans
                </h4>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Upgrade anytime to unlock higher usage limits and all agents
                </p>
              </div>

              {/* Plans List */}
              <div className="space-y-4">
                {plans.map((plan) => {
                  const planTier = planTierOrder[plan.id] ?? 0;
                  const isCurrent = planTier === currentTier;

                  return (
                    <div
                      key={plan.id}
                      className={`rounded-2xl p-5 border transition-all duration-200 relative ${
                        isCurrent
                          ? "bg-indigo-500/[0.04] border-indigo-500/40 shadow-lg shadow-indigo-500/5 ring-1 ring-indigo-500/30"
                          : "bg-zinc-900/40 hover:bg-zinc-900/70 border-zinc-800"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-base font-bold text-white">
                              {plan.name}
                            </h4>
                            {getPlanBadge(plan.id, planTier)}
                          </div>
                          <p className="text-xs text-zinc-400 mt-1">
                            {plan.credits} total credits included
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-black text-white tracking-tight">
                            {plan.amount === 0 ? "Free" : `₹${plan.amount}`}
                          </span>
                          {plan.amount > 0 && (
                            <span className="text-xs text-zinc-500 block">
                              / {plan.validityDays} days
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Features */}
                      <ul className="space-y-2 my-4 pt-3 border-t border-zinc-800/60">
                        {plan.features.map((feature, i) => (
                          <li
                            key={i}
                            className="flex items-center gap-2 text-xs text-zinc-300"
                          >
                            <div className="w-4 h-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                              <Check size={10} />
                            </div>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Action Button */}
                      {renderPlanButton(plan, planTier)}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default BillingDrawer;
