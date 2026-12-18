"use client";

import { useFlow, type Profile } from "@/lib/flow-store";
import { DEFAULT_THEME, colorValue, fontFamily } from "@/components/website/theme";

export type PublicCreator = { profile: Profile; name: string; accent: string; font: string; isOwner: boolean };

/**
 * Who a public page (creators.app/<username>) belongs to. In this demo there is no server, so the
 * signed-in creator sees their own name, photo and chosen look; any other username gets a sample creator.
 * Null until session storage has been read.
 */
export function usePublicCreator(username: string): PublicCreator | null {
  const flow = useFlow();
  if (!flow) return null;
  const own = flow.profile && flow.profile.username.toLowerCase() === username.toLowerCase();
  const theme = (own && flow.site) || DEFAULT_THEME;
  const profile: Profile = own
    ? flow.profile!
    : { firstName: username.charAt(0).toUpperCase() + username.slice(1), lastName: "", username, avatarUrl: "" };
  return {
    profile,
    name: `${profile.firstName} ${profile.lastName}`.trim(),
    accent: colorValue(theme.color),
    font: fontFamily(theme.font),
    isOwner: !!own,
  };
}
