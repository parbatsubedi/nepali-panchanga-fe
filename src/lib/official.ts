"use server";

import type { OfficialRow } from "./api/types";

/** What the API said, or why it could not be asked. */
export type Result<T> = { data: T } | { error: string };

async function call<T>(path: string, key: string, init: RequestInit = {}): Promise<Result<T>> {
  try {
    const res = await fetch(`${process.env.API_URL ?? "http://127.0.0.1:8081"}/api/official${path}`, {
      ...init,
      cache: "no-store",
      headers: { "X-Upload-Key": key },
      signal: AbortSignal.timeout(120_000),
    });
    const body = (await res.json()) as { success: boolean; message: string; data: T };
    return body.success ? { data: body.data } : { error: body.message };
  } catch {
    return { error: "अहिले सर्भरमा पुग्न सकिएन।" };
  }
}

export async function uploadPanchanga(form: FormData) {
  const file = form.get("pdf");
  if (!(file instanceof File) || file.size === 0) return { error: "PDF छान्नुहोस्।" };
  return call<{ id: string; pages: number }>("/uploads", String(form.get("key")), {
    method: "POST",
    body: await file.arrayBuffer(),
  });
}

export async function readPanchangaPage(key: string, id: string, page: number, start: string) {
  return call<{ rows: OfficialRow[]; next: string }>(
    `/uploads/${encodeURIComponent(id)}/pages/${page}?start=${encodeURIComponent(start)}`,
    key,
  );
}

export async function approvePanchangaPage(
  key: string,
  id: string,
  page: number,
  rows: { date: string; values: Record<string, string>; as_printed: boolean }[],
) {
  return call<{ days: number }>(`/uploads/${encodeURIComponent(id)}/pages/${page}`, key, {
    method: "POST",
    body: JSON.stringify({ rows }),
  });
}
