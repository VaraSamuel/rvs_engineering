"use client";

import { useState, useEffect } from "react";
import { api, UserData, ConfigItem } from "@/lib/api";
import StepIndicator from "@/components/StepIndicator";
import Step1 from "@/components/Step1";
import StepDynamic from "@/components/StepDynamic";

const STORAGE_KEY = "rvs_user_id";

type State = {
  step: number;
  userId: string | null;
  userData: Partial<UserData>;
  config: ConfigItem[];
  ready: boolean;
};

export default function Home() {
  const [state, setState] = useState<State>({
    step: 0,
    userId: null,
    userData: {},
    config: [],
    ready: false,
  });

  useEffect(() => {
    async function init() {
      const config = await api.getConfig();
      const storedId = localStorage.getItem(STORAGE_KEY);

      if (storedId) {
        try {
          const user = await api.getUser(storedId);
          setState({
            step: user.current_step >= 4 ? 4 : user.current_step,
            userId: storedId,
            userData: user,
            config,
            ready: true,
          });
          return;
        } catch {
          localStorage.removeItem(STORAGE_KEY);
        }
      }

      setState((s) => ({ ...s, step: 1, config, ready: true }));
    }

    init();
  }, []);

  function handleStep1Complete(userId: string, userData: UserData) {
    localStorage.setItem(STORAGE_KEY, userId);
    setState((s) => ({ ...s, step: 2, userId, userData }));
  }

  function handleStepComplete(updated: Record<string, unknown>) {
    setState((s) => ({
      ...s,
      step: s.step + 1,
      userData: { ...s.userData, ...updated },
    }));
  }

  function handleBack() {
    setState((s) => ({ ...s, step: s.step - 1 }));
  }

  async function handleRestart() {
    localStorage.removeItem(STORAGE_KEY);
    const config = await api.getConfig();
    setState({ step: 1, userId: null, userData: {}, config, ready: true });
  }

  if (!state.ready) {
    return (
      <div className="min-h-screen bg-[#f7f6f3] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const page2 = state.config.filter((c) => c.page_number === 2).map((c) => c.component_name);
  const page3 = state.config.filter((c) => c.page_number === 3).map((c) => c.component_name);

  return (
    <div className="min-h-screen bg-[#f7f6f3] flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {state.step < 4 && (
          <StepIndicator current={state.step} total={3} />
        )}

        {state.step === 1 && <Step1 onComplete={handleStep1Complete} />}

        {state.step === 2 && (
          <StepDynamic
            step={2}
            userId={state.userId!}
            components={page2}
            userData={state.userData}
            onNext={handleStepComplete}
          />
        )}

        {state.step === 3 && (
          <StepDynamic
            step={3}
            userId={state.userId!}
            components={page3}
            userData={state.userData}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )}

        {state.step === 4 && (
          <div className="bg-white rounded-2xl border border-[#e5e1d8] p-8 text-center shadow-sm">
            <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-[#1c1917] mb-2">You&apos;re all set</h2>
            <p className="text-[#78716c] text-sm">Your profile has been saved. Thanks for completing your onboarding.</p>
            <button
              onClick={handleRestart}
              className="mt-6 text-sm text-indigo-600 hover:text-indigo-700 font-medium transition"
            >
              Start over with a new account
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
