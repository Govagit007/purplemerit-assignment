"use client";

import Link from "next/link";
import { PublicSite } from "@/components/website/site-preview";
import { usePublicCreator } from "./creator";

export function CreatorSite({ username }: { username: string }) {
  const creator = usePublicCreator(username);
  if (!creator) return null;

  return (
    <main className="min-h-dvh bg-white">
      <PublicSite profile={creator.profile} accent={creator.accent} font={creator.font} bookHref={`/${username}/book`} />
      {creator.isOwner && <OwnerBar />}
    </main>
  );
}

/** Only the owner sees this: a way back, since they reached their site from the dashboard. */
function OwnerBar() {
  return (
    <div className="fixed inset-x-0 bottom-5 z-20 flex justify-center px-4 font-auth">
      <div className="flex animate-toast-in items-center gap-3 rounded-full border border-hairline bg-white py-1.5 pr-1.5 pl-4 text-[13px] leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.14)]">
        <span className="size-2 rounded-full bg-[#2e9260]" aria-hidden />
        <span className="font-medium text-heading">
          Your site is live<span className="hidden text-body sm:inline"> · this is what visitors see</span>
        </span>
        <Link
          href="/bookings"
          className="inline-flex h-[33px] items-center rounded-full bg-ink-900 px-3.5 font-semibold text-white transition-colors hover:bg-ink-800 focus-visible:ring-2 focus-visible:ring-ink-900/60 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
