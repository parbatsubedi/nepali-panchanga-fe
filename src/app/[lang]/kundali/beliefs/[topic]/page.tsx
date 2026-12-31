import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { BeliefList } from "@/features/jyotish/belief-list";
import { JyotishNav } from "@/features/jyotish/jyotish-nav";
import { getBeliefs } from "@/lib/api/client";

type Props = PageProps<"/[lang]/kundali/beliefs/[topic]">;

const topicOf = async (params: Props["params"]) => {
  const { topic } = await params;
  if (topic !== "dreams" && topic !== "moles") notFound();
  return topic;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = await topicOf(params);
  return { title: (await getTranslations("jyotish"))(topic) };
}

export default function BeliefPage({ params }: Props) {
  return (
    <div className="mx-auto flex max-w-[65ch] flex-col gap-6">
      <Suspense fallback={<Loading />}>
        <Beliefs params={params} />
      </Suspense>
    </div>
  );
}

async function Beliefs({ params }: Pick<Props, "params">) {
  const topic = await topicOf(params);
  const list = await getBeliefs(await getLocale(), topic);
  if (!list) throw new Error("No such list");
  return (
    <>
      <JyotishNav current={topic} />
      <h1 className="np-h1">{(await getTranslations("jyotish"))(topic)}</h1>
      <BeliefList list={list} />
    </>
  );
}
