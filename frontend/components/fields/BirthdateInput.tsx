type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function BirthdateInput({ value, onChange }: Props) {
  const today = new Date().toISOString().split("T")[0];

  return (
    <div>
      <label className="block text-sm font-medium text-[#1c1917] mb-1.5">Date of birth</label>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        max={today}
        className="w-full px-3.5 py-2.5 rounded-lg border border-[#e5e1d8] text-[#1c1917] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
      />
    </div>
  );
}
