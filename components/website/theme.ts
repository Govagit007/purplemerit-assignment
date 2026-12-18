import { DM_Sans, Figtree, Geist, Urbanist } from "next/font/google";

// The looks a creator can pick for their site on the "Here's your website" step (values from the design).
export const SITE_COLORS = [
  { id: "purple", label: "Purple", value: "#592eff" },
  { id: "charcoal", label: "Charcoal", value: "#000100" },
  { id: "orange", label: "Orange", value: "#ff4d00" },
  { id: "red", label: "Red", value: "#e9281f" },
] as const;

const geist = Geist({ subsets: ["latin"], display: "swap" });
const figtree = Figtree({ subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });
const urbanist = Urbanist({ subsets: ["latin"], display: "swap" });

export const SITE_FONTS = [
  { id: "geist", label: "Geist", family: geist.style.fontFamily },
  { id: "figtree", label: "Figtree", family: figtree.style.fontFamily },
  { id: "dm-sans", label: "DM Sans", family: dmSans.style.fontFamily },
  { id: "urbanist", label: "Urbanist", family: urbanist.style.fontFamily },
] as const;

export type SiteColor = (typeof SITE_COLORS)[number]["id"];
export type SiteFont = (typeof SITE_FONTS)[number]["id"];
export type SiteTheme = { color: SiteColor; font: SiteFont };

export const DEFAULT_THEME: SiteTheme = { color: "purple", font: "geist" };

export const colorValue = (id: SiteColor) => SITE_COLORS.find((c) => c.id === id)!.value;
export const fontFamily = (id: SiteFont) => SITE_FONTS.find((f) => f.id === id)!.family;
