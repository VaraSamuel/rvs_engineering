type Values = { street: string; city: string; state: string; zip: string };

type Props = {
  values: Values;
  onChange: (field: keyof Values, value: string) => void;
};

const inputClass =
  "w-full px-3.5 py-2.5 rounded-lg border border-[#e5e1d8] text-[#1c1917] placeholder-[#a8a29e] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition";

export default function AddressFields({ values, onChange }: Props) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-[#1c1917] mb-1">Address</legend>

      <div>
        <label className="block text-xs text-[#78716c] mb-1.5">Street</label>
        <input
          type="text"
          value={values.street}
          onChange={(e) => onChange("street", e.target.value)}
          placeholder="123 Main St"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-[#78716c] mb-1.5">City</label>
          <input
            type="text"
            value={values.city}
            onChange={(e) => onChange("city", e.target.value)}
            placeholder="New York"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs text-[#78716c] mb-1.5">State</label>
          <input
            type="text"
            value={values.state}
            onChange={(e) => onChange("state", e.target.value)}
            placeholder="NY"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-[#78716c] mb-1.5">ZIP code</label>
        <input
          type="text"
          value={values.zip}
          onChange={(e) => onChange("zip", e.target.value)}
          placeholder="10001"
          className={inputClass}
        />
      </div>
    </fieldset>
  );
}
