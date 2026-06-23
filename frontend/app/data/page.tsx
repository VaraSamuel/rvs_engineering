"use client";

import { useState, useEffect, useCallback } from "react";
import { api, UserData } from "@/lib/api";

function cell(value: string | number | null | undefined, truncLen = 32) {
  if (value === null || value === undefined || value === "") return <span className="text-[#c4c0ba]">—</span>;
  const str = String(value);
  return str.length > truncLen ? <span title={str}>{str.slice(0, truncLen)}…</span> : str;
}

export default function DataPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getAllUsers();
      setUsers(data);
      setLastFetched(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [load]);

  return (
    <div className="min-h-screen bg-[#f7f6f3] py-14 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-[#1c1917]">User data</h1>
            <p className="text-[#78716c] text-sm mt-1">
              {users.length} {users.length === 1 ? "record" : "records"}
              {lastFetched && ` · updated ${lastFetched.toLocaleTimeString()}`}
            </p>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium disabled:opacity-40 transition"
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>

        {users.length === 0 && !loading ? (
          <div className="bg-white rounded-2xl border border-[#e5e1d8] py-16 text-center">
            <p className="text-[#78716c] text-sm">
              No users yet — complete the onboarding flow to see data here.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#e5e1d8] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#e5e1d8]">
                    {["Email", "About me", "Street", "City", "State", "ZIP", "Birthdate", "Step", "Created"].map((h) => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-[#78716c] uppercase tracking-wide whitespace-nowrap bg-[#f7f6f3]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, i) => (
                    <tr
                      key={user.id}
                      className={`border-b border-[#e5e1d8] last:border-0 ${i % 2 === 1 ? "bg-[#faf9f7]" : ""}`}
                    >
                      <td className="px-4 py-3 text-[#1c1917] font-medium whitespace-nowrap">{user.email}</td>
                      <td className="px-4 py-3 text-[#78716c] max-w-[160px]">{cell(user.about_me)}</td>
                      <td className="px-4 py-3 text-[#78716c] whitespace-nowrap">{cell(user.street)}</td>
                      <td className="px-4 py-3 text-[#78716c] whitespace-nowrap">{cell(user.city)}</td>
                      <td className="px-4 py-3 text-[#78716c]">{cell(user.state)}</td>
                      <td className="px-4 py-3 text-[#78716c]">{cell(user.zip)}</td>
                      <td className="px-4 py-3 text-[#78716c] whitespace-nowrap">{cell(user.birthdate)}</td>
                      <td className="px-4 py-3">
                        <span className={[
                          "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                          user.current_step >= 4
                            ? "bg-green-50 text-green-700"
                            : "bg-indigo-50 text-indigo-700",
                        ].join(" ")}>
                          {user.current_step >= 4 ? "Complete" : `Step ${user.current_step}`}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#78716c] whitespace-nowrap">
                        {new Date(user.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
