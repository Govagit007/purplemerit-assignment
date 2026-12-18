import type { Metadata } from "next";
import { DmAutomation } from "@/components/sections/dm-automation";

export const metadata: Metadata = { title: "DM Automation" };

export default function Page() {
  return <DmAutomation />;
}
