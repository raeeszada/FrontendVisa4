import { useCallback, useEffect, useState } from "react";

export type Status = "Received" | "Documents verified" | "Processing" | "Approved" | "Rejected";
export const STATUSES: Status[] = ["Received", "Documents verified", "Processing", "Approved", "Rejected"];
export type User = { name: string; email: string; provider: "email" | "google" };
export type MyApp = { ref: string; country: string; visa: string; fee: number; status: Status; createdAt: string };
export type AdminApp = { ref: string; name: string; email: string; country: string; countrySlug: string; visa: string; fee: number; arrival: string; status: Status; createdAt: string };
export type Detail = AdminApp & { dob: string; passportNo: string; passportExpiry: string; nationality: string };
export type Msg = { id: number; name: string; email: string; message: string; createdAt: string };

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(path, { credentials: "same-origin", ...init });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const d = (data as { detail?: unknown }).detail;
    throw new ApiError(typeof d === "string" ? d : r.status === 422 ? "Please check the details and try again." : "Something went wrong. Please try again.", r.status);
  }
  return data as T;
}
export const post = <T,>(path: string, body: unknown) => api<T>(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Please try again.");

export const notifyAuth = () => window.dispatchEvent(new Event("vp-auth"));

// undefined = still loading, null = logged out
export function useMe(): User | null | undefined {
  const [u, setU] = useState<User | null | undefined>(undefined);
  const load = useCallback(() => { api<{ user: User | null }>("/api/auth/me").then((d) => setU(d.user)).catch(() => setU(null)); }, []);
  useEffect(() => {
    load();
    window.addEventListener("vp-auth", load);
    return () => window.removeEventListener("vp-auth", load);
  }, [load]);
  return u;
}
