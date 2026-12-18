import type { Metadata } from "next";
import { Wallet } from "@/components/sections/wallet";

export const metadata: Metadata = { title: "Wallet & Earnings" };

export default function Page() {
  return <Wallet />;
}
