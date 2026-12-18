import type { CSSProperties, SVGProps } from "react";
import { cn } from "@/lib/cn";

type IconProps = SVGProps<SVGSVGElement>;

function Stroke({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export const EyeIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Stroke>
);

export const EyeOffIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.2 3.1M6.6 6.6A16.7 16.7 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
  </Stroke>
);

export const MailIcon = (p: IconProps) => (
  <Stroke {...p}>
    <rect x="2.5" y="4.5" width="19" height="15" rx="1.5" />
    <path d="m3 5.5 9 7 9-7M3 18.5l6.5-6M21 18.5l-6.5-6" />
  </Stroke>
);

export const UserIcon = (p: IconProps) => (
  <Stroke {...p} strokeWidth={2}>
    <circle cx="12" cy="7.5" r="3.5" />
    <path d="M5.5 20.5h13a1 1 0 0 0 1-1 7.5 7.5 0 0 0-15 0 1 1 0 0 0 1 1Z" />
  </Stroke>
);

export const PlusIcon = (p: IconProps) => (
  <Stroke {...p} strokeWidth={3}>
    <path d="M12 6v12M6 12h12" />
  </Stroke>
);


export const SpinnerIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

/* Dashboard */

export const ChevronDownIcon = (p: IconProps) => (
  <Stroke {...p} strokeWidth={1.5}>
    <path d="m6 9.5 6 6 6-6" />
  </Stroke>
);

export const ChevronUpDownIcon = (p: IconProps) => (
  <Stroke {...p} strokeWidth={1.5}>
    <path d="m6 8.5 6-5 6 5M6 15.5l6 5 6-5" />
  </Stroke>
);

export const CloseIcon = (p: IconProps) => (
  <Stroke {...p} strokeWidth={1.5}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Stroke>
);

export const MenuIcon = (p: IconProps) => (
  <Stroke {...p} strokeWidth={1.75}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Stroke>
);

/**
 * The design's Phosphor icons (exported from Figma into /public/icons/ph), drawn as a mask so they take
 * `currentColor` like the inline icons above. Size and colour come from className.
 */
function phosphor(file: string) {
  const style = { mask: `url(/icons/ph/${file}.svg) center / contain no-repeat` } as CSSProperties;
  return function PhosphorIcon({ className }: { className?: string }) {
    return <span aria-hidden className={cn("inline-block shrink-0 bg-current", className)} style={style} />;
  };
}

export const ArrowLeftIcon = phosphor("arrow-left");
export const HomeIcon = phosphor("house");
export const CalendarIcon = phosphor("calendar");
export const ChatIcon = phosphor("chat-circle-dots");
export const ChartIcon = phosphor("chart-bar");
export const HandshakeIcon = phosphor("handshake");
export const BoltIcon = phosphor("lightning");
export const GalleryIcon = phosphor("images");
export const WalletIcon = phosphor("wallet");
export const BookIcon = phosphor("book-open");
export const GlobeIcon = phosphor("globe");
export const ShieldIcon = phosphor("shield");
export const VideoIcon = phosphor("video-camera");
export const CallIcon = phosphor("phone");
export const ClockIcon = phosphor("clock");
export const BroadcastIcon = phosphor("broadcast");
export const TrendUpIcon = phosphor("trend-up");
export const SparkleIcon = phosphor("sparkle");
export const ArrowUpRightIcon = phosphor("arrow-up-right");
export const BellIcon = phosphor("bell");
export const LinkIcon = phosphor("link-simple");
export const ChevronRightIcon = phosphor("caret-right");
export const ChevronLeftIcon = phosphor("caret-left");
export const CheckIcon = phosphor("check");
export const AlertIcon = phosphor("warning");
