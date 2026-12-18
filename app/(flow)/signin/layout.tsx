import type { Metadata } from "next";
import { AnimatedCard } from "@/components/ui/animated-card";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInLayout({ children }: { children: React.ReactNode }) {
  return (
    <AnimatedCard className="max-w-[560px] rounded-[24px] shadow-card font-auth [--btn-weight:600]">{children}</AnimatedCard>
  );
}
