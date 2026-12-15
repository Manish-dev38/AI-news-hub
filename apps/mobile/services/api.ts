export interface ApiConfig {
  baseUrl: string;
  token: string | null;
}

export function getApiConfig(): ApiConfig {
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000";
  return { baseUrl: baseUrl.replace(/\/$/, ""), token: null };
}

export function buildUrl(path: string, params?: Record<string, string | number | undefined>): string {
  const url = new URL(path.replace(/^\//, ""), `${getApiConfig().baseUrl}/`);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export async function apiGet<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const response = await fetch(buildUrl(path, params), {
    headers: getApiConfig().token ? { authorization: `Bearer ${getApiConfig().token}` } : {},
  });
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  const body = (await response.json()) as { ok: boolean; data: T; error?: { message: string } };
  if (!body.ok) throw new Error(body.error?.message ?? "Request failed");
  return body.data;
}

export async function apiPost<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(buildUrl(path), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(getApiConfig().token ? { authorization: `Bearer ${getApiConfig().token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  const body = (await response.json()) as { ok: boolean; data: T; error?: { message: string } };
  if (!body.ok) throw new Error(body.error?.message ?? "Request failed");
  return body.data;
}
