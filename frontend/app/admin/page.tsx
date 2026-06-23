"use client";

import { useState, useEffect } from "react";
import { api, ConfigItem } from "@/lib/api";

const META: Record<string, { title: string; description: string }> = {
  about_me: { title: "About Me", description: "A free-form text area for a personal bio" },
  address: { title: "Address", description: "Street, city, state, and ZIP fields" },
  birthdate: { title: "Date of Birth", description: "A date picker" },
};

export default function AdminPage() {
  const [config, setConfig] = useState<ConfigItem[]>([]);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getConfig().then((data) => {
      setConfig(data);
      setReady(true);
    });
  }, []);

  function move(name: string, toPage: number) {
    setConfig((prev) =>
      prev.map((c) => (c.component_name === name ? { ...c, page_number: toPage } : c))
    );
    setDirty(true);
    setSavedAt(null);
  }

  function canMove(name: string, fromPage: number) {
    return config.filter((c) => c.page_number === fromPage).length > 1;
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateConfig(config);
      setConfig(updated);
      setSavedAt(new Date());
      setDirty(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#f7f6f3] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const page2 = config.filter((c) => c.page_number === 2);
  const page3 = config.filter((c) => c.page_number === 3);

  return (
    <div className="min-h-screen bg-[#f7f6f3] py-14 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-[#1c1917]">Onboarding configuration</h1>
          <p className="text-[#78716c] text-sm mt-1">
            Assign each component to page 2 or page 3. Each page must have at least one.
          </p>
        </div>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {([{ label: "Page 2 — Step 2", items: page2, page: 2 }, { label: "Page 3 — Step 3", items: page3, page: 3 }] as const).map(({ label, items, page }) => (
            <div key={page}>
              <p className="text-xs font-semibold text-[#78716c] uppercase tracking-wider mb-3">{label}</p>
              <div className="space-y-2 min-h-[80px]">
                {items.map((item) => {
                  const meta = META[item.component_name];
                  const targetPage = page === 2 ? 3 : 2;
                  const movable = canMove(item.component_name, page);

                  return (
                    <div key={item.component_name} className="bg-white rounded-xl border border-[#e5e1d8] p-4">
                      <p className="text-sm font-medium text-[#1c1917]">{meta.title}</p>
                      <p className="text-xs text-[#78716c] mt-0.5 mb-3 leading-relaxed">{meta.description}</p>
                      <button
                        onClick={() => move(item.component_name, targetPage)}
                        disabled={!movable}
                        title={!movable ? "Can't move — this page would be left empty" : undefined}
                        className={[
                          "text-xs font-medium px-3 py-1.5 rounded-lg transition",
                          movable
                            ? "text-indigo-600 border border-indigo-200 hover:bg-indigo-50"
                            : "text-[#a8a29e] border border-[#e5e1d8] cursor-not-allowed",
                        ].join(" ")}
                      >
                        Move to page {targetPage} →
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <span className="text-xs text-[#a8a29e]">
            {savedAt ? `Saved at ${savedAt.toLocaleTimeString()}` : dirty ? "Unsaved changes" : ""}
          </span>
          <button
            onClick={save}
            disabled={saving}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
