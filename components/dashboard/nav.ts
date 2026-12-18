import type { ComponentType, SVGProps } from "react";
import {
  BoltIcon,
  BookIcon,
  CalendarIcon,
  ChartIcon,
  ChatIcon,
  GalleryIcon,
  HandshakeIcon,
  HomeIcon,
  WalletIcon,
} from "@/components/ui/icons";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  badge?: number;
  /** The design draws some icons in the darker text colour. */
  darkIcon?: boolean;
};

export const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: "Overview",
    items: [
      { href: "/home", label: "Home", icon: HomeIcon },
      { href: "/bookings", label: "Bookings", icon: CalendarIcon },
      { href: "/messages", label: "Messages", icon: ChatIcon, darkIcon: true },
      { href: "/analytics", label: "Analytics", icon: ChartIcon },
    ],
  },
  {
    group: "Main",
    items: [
      { href: "/brands", label: "Brands & Work", icon: HandshakeIcon, badge: 3 },
      { href: "/dm-automation", label: "DM Automation", icon: BoltIcon, darkIcon: true },
      { href: "/scheduling", label: "Scheduling Posts", icon: GalleryIcon, darkIcon: true },
    ],
  },
  {
    group: "More",
    items: [
      { href: "/wallet", label: "Wallet & Earnings", icon: WalletIcon },
      { href: "/learn", label: "Learn & Earn", icon: BookIcon, darkIcon: true },
    ],
  },
];
