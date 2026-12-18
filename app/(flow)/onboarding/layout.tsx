import type { Metadata } from "next";
import { AnimatedCard } from "@/components/ui/animated-card";

export const metadata: Metadata = { title: "Complete your profile" };

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  // Figma pins this card 222px from the top of a 960px frame (not centred); on screens too short for
  // that it centres instead, so the whole card stays visible (see .pin-or-center in globals.css).
  return (
    <AnimatedCard className="pin-or-center max-w-[440px] self-start rounded-2xl shadow-[0_4px_16px_rgb(0_0_0/0.06)] [--btn-weight:500]">
      {children}
    </AnimatedCard>
  );
}
