import type { Metadata } from "next";
import { ConnectLoader } from "@/components/connect/connect-loader";

export const metadata: Metadata = { title: "संवाद" };

export default function ConnectPage() {
  return <ConnectLoader />;
}
