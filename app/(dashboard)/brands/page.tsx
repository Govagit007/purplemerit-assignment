import type { Metadata } from "next";
import { Brands } from "@/components/sections/brands";

export const metadata: Metadata = { title: "Brands & Work" };

export default function Page() {
  return <Brands />;
}
