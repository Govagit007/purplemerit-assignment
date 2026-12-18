import type { Metadata } from "next";
import { WebsiteStep } from "@/components/website/website-step";

export const metadata: Metadata = { title: "Your website" };

export default function Page() {
  return (
    <div className="min-h-dvh bg-white">
      <WebsiteStep />
    </div>
  );
}
