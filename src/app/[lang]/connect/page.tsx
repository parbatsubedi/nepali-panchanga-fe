import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConnectLoader } from "@/components/connect/connect-loader";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("connect"))("signInTitle") };
}

export default function ConnectPage() {
  return <ConnectLoader />;
}
