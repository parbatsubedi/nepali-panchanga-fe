import type { Metadata } from "next";
import { OfficialUpload } from "@/components/official-upload";

export const metadata: Metadata = { title: "आधिकारिक पञ्चाङ्ग" };

export default function OfficialPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl tracking-[-0.025em]">आधिकारिक पञ्चाङ्ग</h1>
      <OfficialUpload />
    </div>
  );
}
