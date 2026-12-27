"use client";

/* eslint-disable @next/next/no-img-element -- small data URIs cut from the uploaded page */
import { useState, useTransition } from "react";
import type { OfficialRow } from "@/lib/api/types";
import { approvePanchangaPage, readPanchangaPage, uploadPanchanga } from "@/lib/official";
import { officialFields } from "@/lib/official-fields";

const input = "h-9 rounded-md border bg-background px-2";
const button =
  "h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98] disabled:opacity-50";

const labels = new Map(officialFields);

export function OfficialUpload() {
  const [key, setKey] = useState("");
  const [upload, setUpload] = useState<{ id: string; pages: number }>();
  const [page, setPage] = useState(1);
  const [start, setStart] = useState("");
  const [read, setRead] = useState<{ rows: OfficialRow[]; next: string }>();
  const [asPrinted, setAsPrinted] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState("");
  const [busy, startTransition] = useTransition();

  const send = (form: FormData) =>
    startTransition(async () => {
      form.set("key", key);
      const res = await uploadPanchanga(form);
      if ("error" in res) return setMessage(res.error);
      setUpload(res.data);
      setPage(1);
      setRead(undefined);
      setMessage(`${res.data.pages} पृष्ठ आयो।`);
    });

  const readPage = () =>
    startTransition(async () => {
      const res = await readPanchangaPage(key, upload!.id, page, start);
      setRead("error" in res ? undefined : res.data);
      setAsPrinted({});
      setMessage("error" in res ? res.error : "");
    });

  const approve = () =>
    startTransition(async () => {
      const rows = read!.rows.map((r) => ({ date: r.date, values: r.values, as_printed: !!asPrinted[r.date] }));
      const res = await approvePanchangaPage(key, upload!.id, page, rows);
      if ("error" in res) return setMessage(res.error);
      setMessage(`पृष्ठ ${page} का ${res.data.days} दिन स्वीकृत भए।`);
      setStart(read!.next);
      setPage(page + 1);
      setRead(undefined);
    });

  const correct = (date: string, field: string, value: string) =>
    setRead({
      ...read!,
      rows: read!.rows.map((r) => (r.date === date ? { ...r, values: { ...r.values, [field]: value } } : r)),
    });

  const flagged = read?.rows.filter((r) => r.problems?.length) ?? [];

  return (
    <div className="space-y-6">
      <form action={send} className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm">
          <span className="block">अपलोड कुञ्जी</span>
          <input type="password" value={key} onChange={(e) => setKey(e.target.value)} required className={input} />
        </label>
        <label className="space-y-1 text-sm">
          <span className="block">पञ्चाङ्ग PDF</span>
          <input type="file" name="pdf" accept="application/pdf" required className="text-sm" />
        </label>
        <button type="submit" disabled={busy} className={button}>
          अपलोड
        </button>
      </form>

      {upload && (
        <div className="flex flex-wrap items-end gap-3 border-t pt-4">
          <label className="space-y-1 text-sm">
            <span className="block">पृष्ठ (/{upload.pages})</span>
            <input
              type="number"
              min={1}
              max={upload.pages}
              value={page}
              onChange={(e) => {
                setPage(Number(e.target.value));
                setRead(undefined);
              }}
              className={`${input} w-24`}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block">पहिलो हरफको मिति (वि.सं.)</span>
            <input value={start} onChange={(e) => setStart(e.target.value)} placeholder="2083-01-01" className={input} />
          </label>
          <button type="button" onClick={readPage} disabled={busy || !start} className={button}>
            पृष्ठ पढ्नुहोस्
          </button>
        </div>
      )}

      <p role="status" className="min-h-6 text-sm">
        {busy ? "काम हुँदैछ…" : message}
      </p>

      {read && (
        <section className="space-y-4">
          <p className="text-sm tabular-nums">
            {read.rows.length} दिन, {flagged.length} जाँच्नुपर्ने ({read.rows[0]?.date} देखि {read.rows.at(-1)?.date})
          </p>
          <ul className="divide-y border-y">
            {flagged.map((row) => (
              <li key={row.date} className="space-y-2 py-3">
                <h2 className="font-mono text-sm tabular-nums">{row.date}</h2>
                {[...new Set(row.problems!.map((p) => p.field))].map((field) => (
                  <div key={field} className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="w-32 text-muted-foreground">{labels.get(field)}</span>
                    {row.cells?.[field] && (
                      <img src={row.cells[field]} alt={`${labels.get(field)}, छापिएको`} className="h-9 border bg-white" />
                    )}
                    <input
                      aria-label={`${row.date} ${labels.get(field)}`}
                      value={row.values[field] ?? ""}
                      onChange={(e) => correct(row.date, field, e.target.value)}
                      className={`${input} w-32 font-mono`}
                    />
                    <span className="text-xs text-muted-foreground">
                      {row.problems!.filter((p) => p.field === field).map((p) => p.reason).join("; ")}
                    </span>
                  </div>
                ))}
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={!!asPrinted[row.date]}
                    onChange={(e) => setAsPrinted({ ...asPrinted, [row.date]: e.target.checked })}
                  />
                  पानामा यस्तै छापिएको छ
                </label>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            घ.प. लाई 25|12, समयलाई 15:43, अहोरात्रलाई A, र एउटै कोठाका दुई मान ; ले छुट्याएर लेख्नुहोस्।
          </p>
          <details>
            <summary className="cursor-pointer text-sm">सबै पढिएका मान</summary>
            <div className="mt-2 overflow-x-auto">
              <table className="font-mono text-xs tabular-nums">
                <thead>
                  <tr>
                    <th className="p-1 text-left">मिति</th>
                    {officialFields.map(([field, label]) => (
                      <th key={field} className="p-1 text-left font-sans">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {read.rows.map((r) => (
                    <tr key={r.date}>
                      <td className="p-1">{r.date}</td>
                      {officialFields.map(([field]) => (
                        <td key={field} className="p-1">
                          {r.values[field]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <button type="button" onClick={approve} disabled={busy} className={button}>
            यो पृष्ठ स्वीकृत गर्नुहोस्
          </button>
        </section>
      )}
    </div>
  );
}
