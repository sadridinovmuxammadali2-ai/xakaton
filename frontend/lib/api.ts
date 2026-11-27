"use client";

import { useCallback, useEffect, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
const TOKEN_KEY = "ziyo_token";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {}
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {}
  },
};

type Options = Omit<RequestInit, "body"> & { json?: unknown };

export async function api<T>(path: string, { json, ...init }: Options = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = tokenStore.get();
  if (token) headers.set("authorization", `Bearer ${token}`);

  let body: string | undefined;
  if (json !== undefined) {
    headers.set("content-type", "application/json");
    body = JSON.stringify(json);
  }

  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, { ...init, headers, body });
  } catch {
    throw new ApiError("Serverga ulanib bo'lmadi. Backend ishlayotganini tekshiring.", 0);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error ?? "Kutilmagan xatolik yuz berdi", res.status);
  return data as T;
}

/** Fayl yuklash (multipart) — jarayon foizi bilan. fetch progress bermagani uchun XHR ishlatiladi. */
export function uploadWithProgress<T>(path: string, form: FormData, onProgress: (ratio: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}/api${path}`);
    const token = tokenStore.get();
    if (token) xhr.setRequestHeader("authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      let data: { error?: string } | null = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(data as T);
      else reject(new ApiError(data?.error ?? "Yuklab bo'lmadi", xhr.status));
    };
    xhr.onerror = () => reject(new ApiError("Serverga ulanib bo'lmadi", 0));
    xhr.send(form);
  });
}

type Loaded<T> ={ path: string | null; tick: number; data?: T; error?: string };

/** Oddiy ma'lumot yuklash hook'i: path o'zgarsa yoki reload() chaqirilsa qayta yuklaydi. */
export function useApi<T>(path: string | null) {
  const [res, setRes] = useState<Loaded<T>>({ path: null, tick: -1 });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api<T>(path)
      .then((data) => !cancelled && setRes({ path, tick, data }))
      .catch((e: Error) => !cancelled && setRes({ path, tick, error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [path, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const fresh = res.path === path;
  return {
    data: fresh ? res.data : undefined,
    error: fresh ? res.error : undefined,
    loading: Boolean(path) && (!fresh || res.tick !== tick) && !(fresh && res.data),
    reload,
  };
}
