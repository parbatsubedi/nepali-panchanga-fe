import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/loading";
import { convert } from "@/lib/api/client";
import { toNepaliDigits, weekdaysNe } from "@/lib/format";

export const metadata: Metadata = { title: "मिति परिवर्तन" };

export default function ConverterPage(props: PageProps<"/converter">) {
  return (
    <div className="mx-auto max-w-xl space-y-8">
      <h1 className="font-heading text-4xl tracking-[-0.025em]">मिति परिवर्तन</h1>
      <Suspense fallback={<Loading />}>
        <Converter searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim();

async function Converter({ searchParams }: Pick<PageProps<"/converter">, "searchParams">) {
  const query = await searchParams;
  const ad = first(query.ad);
  const bs = first(query.bs);
  const input = bs ? (["bs", bs] as const) : ad ? (["ad", ad] as const) : null;
  const result = input && (await convert(input[0], input[1]));

  return (
    <div className="space-y-8">
      {/* Plain GET forms: they work without JavaScript and give shareable links. */}
      <form action="/converter" className="flex items-end gap-2">
        <label className="flex-1 space-y-1.5 text-sm">
          <span>वि.सं. (YYYY-MM-DD)</span>
          <Input name="bs" defaultValue={bs} placeholder="2083-01-01" pattern="\d{4}-\d{2}-\d{2}" required />
        </label>
        <Button type="submit">इस्वीमा</Button>
      </form>
      <form action="/converter" className="flex items-end gap-2">
        <label className="flex-1 space-y-1.5 text-sm">
          <span>इस्वी (AD)</span>
          <Input name="ad" type="date" defaultValue={ad} required />
        </label>
        <Button type="submit">वि.सं.मा</Button>
      </form>
      <div aria-live="polite">
        {input && !result && <p className="text-primary">यो मिति मान्य छैन वा पात्रोको दायराभन्दा बाहिर छ।</p>}
        {result && (
          <div className="space-y-2 border-y py-4">
            <p className="font-heading text-3xl">
              {toNepaliDigits(result.bs.day)} {result.bs.month_name_ne} {toNepaliDigits(result.bs.year)},{" "}
              {weekdaysNe[result.weekday]}
            </p>
            <p className="font-mono text-sm tabular-nums">{result.ad}</p>
            <Link href={`/day/${result.bs.date}`} className="text-sm underline underline-offset-4">
              यो दिनको पञ्चाङ्ग
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
