import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The share card for links to the site (LinkedIn, WhatsApp, X…), drawn at build time. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#1d0074", color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="50" height="56" viewBox="0 0 25 28" fill="none">
            <g stroke="#d04cff" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
              <path d="M12.5 2 22 6.8 20.8 19 12.5 25.5 4.2 19 3 6.8Z" />
              <path d="M6 5.4h13" />
              <path d="M3 6.8 12.5 11 22 6.8M12.5 11v14.5" />
              <path d="M6.4 8.6 7.5 18.4l3.3 4M18.6 8.6l-1.1 9.8-3.3 4" strokeWidth="1.1" />
            </g>
          </svg>
          <div style={{ fontSize: 40, fontWeight: 600 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: "#c9b8ff" }}>The link-in-bio that pays you</div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.08, maxWidth: 900 }}>{SITE_TAGLINE}</div>
          <div style={{ fontSize: 28, color: "#d9d0ff", maxWidth: 940, lineHeight: 1.35 }}>
            Your website, paid 1:1 calls, memberships and brand deals — in one link.
          </div>
        </div>
        <div style={{ fontSize: 22, color: "#a99bdc" }}>by PurpleMerit</div>
      </div>
    ),
    size,
  );
}
