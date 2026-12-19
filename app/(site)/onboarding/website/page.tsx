import type { Metadata } from "next";
import { WebsiteStep } from "@/components/website/website-step";
import { PRIVATE_ROBOTS } from "@/lib/site";

export const metadata: Metadata = { title: "Your website", robots: PRIVATE_ROBOTS };

export default function Page() {
  return (
    <div className="min-h-dvh bg-white">
      <WebsiteStep />
    </div>
  );
}
