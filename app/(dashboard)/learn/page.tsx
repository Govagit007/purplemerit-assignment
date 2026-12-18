import type { Metadata } from "next";
import { Learn } from "@/components/sections/learn";

export const metadata: Metadata = { title: "Learn & Earn" };

export default function Page() {
  return <Learn />;
}
