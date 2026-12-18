import type { Metadata } from "next";
import { Scheduling } from "@/components/sections/scheduling";

export const metadata: Metadata = { title: "Scheduling Posts" };

export default function Page() {
  return <Scheduling />;
}
