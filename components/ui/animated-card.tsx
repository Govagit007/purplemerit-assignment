"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A card whose height follows its content with a transition, so moving between steps
 * morphs the card instead of jumping. Content changes are measured with ResizeObserver.
 */
export function AnimatedCard({ className, children }: { className?: string; children: ReactNode }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0]?.blockSize ?? el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={cn(
        "w-full overflow-hidden border border-field bg-white",
        "transition-[height,opacity] duration-[420ms] ease-out-soft",
        className,
      )}
      // Hidden until first measured (and while a guarded step has nothing to show yet).
      // +2: the 1px border sits inside the card's box, as Figma's inside stroke does.
      // --card-h lets a layout position the card by its height (see .pin-or-center).
      style={{ height: height && height + 2, opacity: height ? 1 : 0, "--card-h": `${(height ?? 0) + 2}px` } as CSSProperties}
    >
      <div ref={innerRef}>{children}</div>
    </section>
  );
}
