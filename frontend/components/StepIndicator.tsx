const LABELS = ["Account", "Profile", "Details"];

type Props = {
  current: number;
  total: number;
};

export default function StepIndicator({ current, total }: Props) {
  return (
    <div className="flex items-start justify-between">
      {Array.from({ length: total }).map((_, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;

        return (
          <div key={step} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div
                className={[
                  "w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all",
                  done
                    ? "bg-indigo-600 text-white"
                    : active
                    ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                    : "bg-white border-2 border-[#e5e1d8] text-[#a8a29e]",
                ].join(" ")}
              >
                {done ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step
                )}
              </div>
              <span
                className={[
                  "mt-2 text-xs font-medium",
                  active ? "text-indigo-600" : done ? "text-[#78716c]" : "text-[#a8a29e]",
                ].join(" ")}
              >
                {LABELS[i]}
              </span>
            </div>

            {i < total - 1 && (
              <div
                className={[
                  "flex-1 h-px mx-3 mb-5 transition-colors",
                  done ? "bg-indigo-600" : "bg-[#e5e1d8]",
                ].join(" ")}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
