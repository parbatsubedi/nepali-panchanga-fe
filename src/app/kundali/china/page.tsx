import type { Metadata } from "next";
import { ChinaView } from "@/components/china-view";

export const metadata: Metadata = { title: "चिना" };

export default function ChinaPage() {
  return <ChinaView />;
}
