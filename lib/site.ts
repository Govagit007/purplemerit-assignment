/** Absolute site URL for canonical links, Open Graph and the sitemap. Set NEXT_PUBLIC_SITE_URL to override. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const SITE_NAME = "Creators.app";
export const SITE_TAGLINE = "Turn your audience into income";
export const SITE_DESCRIPTION =
  "One link for your website, paid 1:1 calls, memberships and brand deals — with an AI agent that answers DMs and books you while you create.";

/** For pages behind sign-in and the sign-up steps: useful to people, not to search results. */
export const PRIVATE_ROBOTS = { index: false, follow: false } as const;

/** The site-wide share card (app/opengraph-image.tsx), for pages that set their own Open Graph tags. */
export const OG_IMAGE = [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} — ${SITE_TAGLINE}` }];
