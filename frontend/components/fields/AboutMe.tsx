type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function AboutMe({ value, onChange }: Props) {
  return (
    <div>
      <label className="block text-sm font-medium text-[#1c1917] mb-1">About me</label>
      <p className="text-xs text-[#78716c] mb-2">
        A short bio — your background, what you&apos;re working on, anything you&apos;d like to share.
      </p>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="I'm a..."
        className="w-full px-3.5 py-2.5 rounded-lg border border-[#e5e1d8] text-[#1c1917] placeholder-[#a8a29e] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
      />
    </div>
  );
}
