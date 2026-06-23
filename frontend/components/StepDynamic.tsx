"use client";

import { useState } from "react";
import { api, UserData } from "@/lib/api";
import AboutMe from "@/components/fields/AboutMe";
import AddressFields from "@/components/fields/AddressFields";
import BirthdateInput from "@/components/fields/BirthdateInput";

type AddressKeys = "street" | "city" | "state" | "zip";

type FormData = {
  about_me: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  birthdate: string;
};

type Props = {
  step: 2 | 3;
  userId: string;
  components: string[];
  userData: Partial<UserData>;
  onNext: (updated: Record<string, unknown>) => void;
  onBack?: () => void;
};

const STEP_COPY = {
  2: { title: "Tell us about yourself", sub: "Fill in whatever applies to you." },
  3: { title: "Almost done", sub: "Just a couple more things." },
};

export default function StepDynamic({ step, userId, components, userData, onNext, onBack }: Props) {
  const [form, setForm] = useState<FormData>({
    about_me: userData.about_me ?? "",
    street: userData.street ?? "",
    city: userData.city ?? "",
    state: userData.state ?? "",
    zip: userData.zip ?? "",
    birthdate: userData.birthdate ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set(field: keyof FormData) {
    return (value: string) => setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload: Record<string, unknown> = { current_step: step + 1 };
    if (components.includes("about_me")) payload.about_me = form.about_me;
    if (components.includes("address")) {
      payload.street = form.street;
      payload.city = form.city;
      payload.state = form.state;
      payload.zip = form.zip;
    }
    if (components.includes("birthdate")) {
      payload.birthdate = form.birthdate || null;
    }

    try {
      await api.updateUser(userId, payload);
      onNext(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const { title, sub } = STEP_COPY[step];

  return (
    <div className="bg-white rounded-2xl border border-[#e5e1d8] p-8 mt-7 shadow-sm">
      <h1 className="text-[1.375rem] font-semibold text-[#1c1917] mb-1">{title}</h1>
      <p className="text-[#78716c] text-sm mb-6">{sub}</p>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {components.includes("about_me") && (
          <AboutMe value={form.about_me} onChange={set("about_me")} />
        )}
        {components.includes("address") && (
          <AddressFields
            values={{ street: form.street, city: form.city, state: form.state, zip: form.zip }}
            onChange={(field, val) => set(field as AddressKeys)(val)}
          />
        )}
        {components.includes("birthdate") && (
          <BirthdateInput value={form.birthdate} onChange={set("birthdate")} />
        )}

        <div className={`flex gap-3 pt-1 ${onBack ? "" : ""}`}>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex-1 py-2.5 border border-[#e5e1d8] text-[#1c1917] text-sm font-medium rounded-lg hover:bg-[#f7f6f3] transition"
            >
              Back
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Saving…" : step === 3 ? "Finish" : "Continue"}
          </button>
        </div>
      </form>
    </div>
  );
}
