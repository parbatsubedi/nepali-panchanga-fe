import type { Metadata } from "next";
import { ChinaView } from "@/features/documents/china-view";
import nepali from "../../../../../messages/ne.json";

export const metadata: Metadata = { title: { absolute: `${nepali.china.title} · ${nepali.app.brand}` } };

export default function ChinaPage() {
  return <ChinaView />;
}
