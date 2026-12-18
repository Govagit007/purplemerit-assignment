"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { updateFlow, useGuardedFlow } from "@/lib/flow-store";
import { SitePreview } from "./site-preview";
import { DEFAULT_THEME, SITE_COLORS, SITE_FONTS, colorValue, fontFamily, type SiteTheme } from "./theme";

const FEATURES = [
  { icon: "/icons/image-19.svg", text: "Post exclusive content for your subscribers" },
  { icon: "/icons/credit-card.svg", text: "Sell memberships & one-off unlocks" },
  { icon: "/icons/link-simple.svg", text: "Replace every other bio link with this one" },
];

/** 3g — the creator's new site with a live preview of the colour and font they pick. */
export function WebsiteStep() {
  const flow = useGuardedFlow((s) => !!s.signedIn && !!s.profile);
  const router = useRouter();
  const [theme, setTheme] = useState<SiteTheme>(flow?.site ?? DEFAULT_THEME);
  if (!flow?.profile) return null;

  function finish(saveTheme: boolean) {
    if (saveTheme) updateFlow({ site: theme });
    router.push("/bookings");
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pt-10 pb-20 animate-step-in lg:px-12 lg:pb-[159px]">
      <header className="text-center leading-[normal]">
        <h1 className="text-[30px] font-bold text-heading">Here’s your website</h1>
        <p className="mt-1 text-[15px] leading-[18px] text-body">Preview and customize the look — you can always change this later.</p>
      </header>

      <div className="mt-[42px] flex flex-col gap-[23px] xl:flex-row xl:items-start">
        <SitePreview
          profile={flow.profile}
          accent={colorValue(theme.color)}
          font={fontFamily(theme.font)}
          className="h-[440px] w-full sm:h-[600px] xl:h-[763px] xl:min-w-0 xl:max-w-[800px] xl:flex-1"
        />

        <div className="flex flex-col gap-[13px] xl:mt-1 xl:w-[512px] xl:shrink-0">
          <section className="flex flex-col rounded-2xl border border-field bg-white p-7 leading-[normal] shadow-[0_4px_16px_rgb(0_0_0/0.06)] xl:h-[574px]">
            <h2 className="text-[20px] font-bold text-heading">Make it yours</h2>
            <p className="mt-6 text-[13px] text-body">Pick a look for your site. You can change this anytime.</p>

            <fieldset className="mt-6">
              <legend className="text-[13px] font-medium text-body">Color</legend>
              <div className="mt-6 flex gap-4">
                {SITE_COLORS.map((c) => (
                  <label key={c.id} className="flex w-12 cursor-pointer flex-col items-center gap-1.5">
                    <input
                      type="radio"
                      name="site-color"
                      className="peer sr-only"
                      checked={theme.color === c.id}
                      onChange={() => setTheme((t) => ({ ...t, color: c.id }))}
                    />
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-full transition-shadow duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-ink-900/30 peer-focus-visible:ring-offset-2",
                        theme.color === c.id ? "inset-ring-2 inset-ring-[#17171c]" : "hover:inset-ring-1 hover:inset-ring-field",
                      )}
                    >
                      <span className="size-9 rounded-full" style={{ background: c.value }} />
                    </span>
                    <span className="text-[11px] leading-[13px] text-hint">{c.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-6">
              <legend className="text-[13px] font-medium text-body">Font</legend>
              <div className="mt-6 flex flex-col gap-2.5">
                {SITE_FONTS.map((f) => (
                  <label key={f.id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="site-font"
                      className="peer sr-only"
                      checked={theme.font === f.id}
                      onChange={() => setTheme((t) => ({ ...t, font: f.id }))}
                    />
                    <span
                      className={cn(
                        "flex items-center gap-3 rounded-[10px] bg-chip px-3.5 text-heading transition-[border-color] duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-ink-900/30 peer-focus-visible:ring-offset-2",
                        theme.font === f.id ? "h-[46px] border-[1.5px] border-[#17171c]" : "h-11 border border-field hover:border-field-hover",
                      )}
                    >
                      <span className="w-[22px] text-[18px]" style={{ fontFamily: f.family }}>
                        Aa
                      </span>
                      <span className="text-[13px]">{f.label}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <ul className="flex flex-col gap-6 rounded-2xl xl:h-[172px] border border-field bg-white p-7 text-[16px] leading-[normal] text-body shadow-[0_4px_16px_rgb(0_0_0/0.06)]">
            {FEATURES.map((f) => (
              <li key={f.text} className="flex items-center gap-3 leading-[19px]">
                <Image src={f.icon} alt="" width={19} height={19} unoptimized />
                {f.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-[42px] flex flex-col gap-[17px] sm:flex-row">
        <button
          type="button"
          onClick={() => finish(true)}
          className="h-16 rounded-lg bg-accent px-[21px] sm:w-[278px] text-[16px] leading-[normal] font-medium text-white transition-colors hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Complete Building the Website
        </button>
        <button
          type="button"
          onClick={() => finish(false)}
          className="h-16 w-full rounded-lg border border-field bg-social px-6 text-[16px] leading-[normal] text-heading transition-colors hover:border-field-hover hover:bg-chip focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 focus-visible:outline-none sm:w-[217px]"
        >
          Skip to Dashboard
        </button>
      </div>
    </main>
  );
}
