import { cn } from "@/lib/cn";

/** The PurpleMerit gem, redrawn as a vector from the brand artwork so it stays sharp at any size. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 25 28" fill="none" className={cn("h-6 w-auto shrink-0", className)}>
      {/* Solid colour, not a gradient: a gradient defined in a hidden copy (the off-screen sidebar) wouldn't paint. */}
      <g stroke="#b12ee3" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M12.5 2 22 6.8 20.8 19 12.5 25.5 4.2 19 3 6.8Z" />
        <path d="M6 5.4h13" />
        <path d="M3 6.8 12.5 11 22 6.8M12.5 11v14.5" />
        <path d="M6.4 8.6 7.5 18.4l3.3 4M18.6 8.6l-1.1 9.8-3.3 4" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

/** Gem + "PurpleMerit™" wordmark. The text is live type, so it stays crisp and readable on light headers. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-1.5 text-ink-900", className)}>
      <LogoMark className="max-sm:h-5" />
      <span className="font-manrope text-[17px] leading-6 font-semibold tracking-[-0.01em] max-sm:text-[15px]">
        PurpleMerit<sup className="ml-px align-super text-[7px] font-medium">TM</sup>
      </span>
    </span>
  );
}
