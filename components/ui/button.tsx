import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { SpinnerIcon } from "./icons";

type Variant = "primary" | "accent" | "muted" | "social" | "ghost";

const VARIANTS: Record<Variant, string> = {
  primary: "h-12 rounded-lg text-base bg-ink-900 text-white hover:bg-ink-800 disabled:bg-disabled disabled:text-disabled-ink",
  accent: "h-12 rounded-lg text-base bg-accent text-white hover:bg-accent-hover disabled:bg-disabled disabled:text-disabled-ink",
  muted: "h-12 rounded-lg text-base bg-muted-btn text-white",
  social: "h-[42px] rounded-xl text-base border border-field bg-social text-heading hover:border-field-hover hover:bg-chip",
  ghost: "h-12 rounded-lg text-sm text-body [--btn-weight:500] hover:bg-chip hover:text-ink-900",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  /** Shows a spinner and blocks clicks without switching to the greyed-out disabled look. */
  loading?: boolean;
  /** Size to the className width instead of filling the row. */
  fit?: boolean;
};

export function Button({ variant = "primary", loading, fit, className, children, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      className={cn(
        // Weight comes from the card (--btn-weight): the auth cards use semibold, onboarding uses regular.
        "relative inline-flex items-center justify-center gap-2.5 [font-weight:var(--btn-weight,600)] select-none",
        "transition-[background-color,border-color,color,transform] duration-200 ease-out active:scale-[0.985] disabled:cursor-not-allowed disabled:active:scale-100",
        "outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2",
        VARIANTS[variant],
        !fit && "w-full",
        loading && "pointer-events-none",
        className,
      )}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-2.5 transition-opacity", loading && "opacity-0")}>
        {children}
      </span>
      {loading && <SpinnerIcon className="absolute size-5 animate-spin" />}
    </button>
  );
}
