import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SpinnerIcon } from "@/components/ui/icons";

/* The dashboard has its own, denser button scale than the auth cards (components/ui/button). */

type Tone = "solid" | "outline" | "danger" | "danger-outline" | "inverse" | "live";
const TONES: Record<Tone, string> = {
  solid: "bg-ink-900 text-white hover:bg-ink-800 aria-busy:bg-heading disabled:bg-[#eceae7] disabled:text-[#a09fa8]",
  outline: "border border-hairline bg-white text-ink-900 hover:border-field-hover hover:bg-surface disabled:text-disabled-ink",
  danger: "bg-[#d94848] text-white hover:bg-[#c73d3d]",
  "danger-outline": "border border-[#d94848] bg-white text-[#d94848] hover:bg-live-soft",
  inverse: "bg-white text-ink-900 hover:bg-white/90 disabled:bg-[#2e2d34] disabled:text-[#c8c7d0]",
  live: "bg-live text-white hover:bg-live-hover",
};
// Each size owns its corners, so callers never need to override them.
const SIZES = {
  sm: "h-8 rounded-lg px-3.5 text-sm",
  md: "h-[34px] rounded-lg px-4 text-[15px]",
  lg: "h-10 rounded-lg px-5 text-[15px]",
  /** 13px card actions; height comes from className (35 outlined, 33 solid, as in the design). */
  row: "rounded-[10px] px-3.5 text-[13px] leading-[normal]",
  /** Page-header action (Save availability). */
  head: "rounded-[10px] px-[18px] text-sm leading-[normal]",
  /** Rounded 13px buttons, as in the floating booking-link bar; height comes from className (33, or 35 with a border). */
  pill: "rounded-full px-3.5 text-[13px] leading-[normal]",
};

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: Tone;
  size?: keyof typeof SIZES;
  loading?: boolean;
};

export function Btn({ tone = "solid", size = "md", loading, className, children, type = "button", ...props }: BtnProps) {
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap select-none",
        "transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100",
        "outline-none focus-visible:ring-2 focus-visible:ring-ink-900/70 focus-visible:ring-offset-2",
        TONES[tone],
        SIZES[size],
        loading && "pointer-events-none",
        className,
      )}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-2 transition-opacity", loading && "opacity-0")}>{children}</span>
      {loading && <SpinnerIcon className="absolute size-4 animate-spin" />}
    </button>
  );
}

const CHIP_TONES = {
  neutral: "bg-surface text-heading",
  warn: "bg-[#fff4e5] text-[#b06810]",
  success: "bg-success-soft text-success-ink",
  live: "bg-live-soft text-live",
};

export function Chip({ tone = "neutral", className, children }: { tone?: keyof typeof CHIP_TONES; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-full px-2.5 text-[11px] leading-[normal] font-medium whitespace-nowrap", CHIP_TONES[tone], className)}>
      {children}
    </span>
  );
}

/** A caller's photo, or their letter avatar when they have none. */
export function CallerAvatar({ caller, size = 24, className }: { caller: { name: string; photo?: string }; size?: number; className?: string }) {
  if (!caller.photo) return <Initial name={caller.name} size={size} className={className} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny local avatar; next/image adds nothing here
    <img src={caller.photo} alt="" width={size} height={size} style={{ width: size, height: size }}
      className={cn("shrink-0 self-start rounded-full object-cover", className)} />
  );
}

/** Letter avatar, as used for callers throughout the design. Sized by prop so callers never fight the base classes. */
export function Initial({ name, size = 22, night, className }: { name: string; size?: number; night?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        night ? "bg-white/10 text-white" : "bg-surface text-ink-800",
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export function SectionLabel({ count, children }: { count?: number; children: ReactNode }) {
  return (
    <h2 className="flex h-[18px] items-center gap-2 text-[11px] leading-[normal] font-semibold tracking-[0.6px] text-body uppercase">
      {children}
      {count !== undefined && (
        <span className="inline-flex h-[18px] min-w-[22px] items-center justify-center rounded-full bg-surface px-[7px] tracking-normal text-ink-900 tabular-nums">
          {count}
        </span>
      )}
    </h2>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-2xl border border-hairline bg-white", className)}>{children}</section>;
}

/** `small` is the 24px title used on sub-pages such as Availability. */
export function PageHeader({ title, subtitle, actions, small }: { title: string; subtitle: string; actions?: ReactNode; small?: boolean }) {
  return (
    <header className={cn("flex flex-wrap justify-between gap-x-3 gap-y-4", small ? "items-center" : "items-start")}>
      <div>
        <h1 className={cn("leading-[normal] font-semibold text-ink-900", small ? "text-2xl" : "text-[28px]")}>{title}</h1>
        <p className={cn("text-sm leading-[normal] text-body", small ? "mt-1.5" : "mt-1")}>{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}
