const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type UserData = {
  id: string;
  email: string;
  about_me: string | null;
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  birthdate: string | null;
  current_step: number;
  created_at: string;
};

export type ConfigItem = {
  component_name: string;
  page_number: number;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail ?? "Something went wrong");
  return data as T;
}

export const api = {
  createUser: (email: string, password: string) =>
    request<UserData>("/users", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getUser: (id: string) => request<UserData>(`/users/${id}`),

  updateUser: (id: string, data: Record<string, unknown>) =>
    request<UserData>(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  getAllUsers: () => request<UserData[]>("/users"),

  getConfig: () => request<ConfigItem[]>("/config"),

  updateConfig: (config: ConfigItem[]) =>
    request<ConfigItem[]>("/config", {
      method: "PUT",
      body: JSON.stringify(config),
    }),
};
