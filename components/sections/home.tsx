"use client";

import Image from "next/image";
import Link from "next/link";
import { useNow } from "@/lib/demo-clock";
import { useFlow } from "@/lib/flow-store";
import { useBookings } from "@/lib/bookings-store";
import { activeCalls } from "@/lib/bookings";
import { NextCallCard } from "@/components/dashboard/calls";
import { useToast } from "@/components/dashboard/toast";
import { ArrowUpRightIcon, BellIcon, CalendarIcon, ChartIcon, ChatIcon, ChevronRightIcon, GlobeIcon, LinkIcon, TrendUpIcon, WalletIcon } from "@/components/ui/icons";
import { Card, CardTitle, Stat } from "./kit";

const ACTIVITY = [
  { who: "Sneha Kulkarni", what: "joined Inner Circle", amount: "₹599/mo", when: "12 min ago", photo: "/avatars/meera.png" },
  { who: "Arjun Nair", what: "unlocked “7-day morning flow”", amount: "₹249", when: "48 min ago", photo: "/avatars/kabir.png" },
  { who: "Zomato", what: "sent a collab brief via your AI agent", when: "1h ago" },
  { who: "Ishita Bose", what: "commented on “Sunday market haul”", when: "2h ago", photo: "/avatars/ananya.png" },
  { who: "Rahul Verma", what: "renewed Community", amount: "₹199/mo", when: "3h ago", photo: "/avatars/rohan.png" },
];

export function HomeOverview() {
  const flow = useFlow();
  const bookings = useBookings();
  const now = useNow(60_000);
  const toast = useToast();
  if (!flow?.profile || !bookings) return null;

  const { firstName, username } = flow.profile;
  const hour = new Date(now).getHours();
  const greeting = `Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${firstName}`;
  const next = activeCalls(bookings.calls, now)[0];
  const pending = bookings.requests.length;

  const copy = async (url: string, what: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast(`${what} copied`);
    } catch {
      toast(`Copy this link: ${url}`);
    }
  };

  return (
    <>
      <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.01em] text-ink-900">{greeting}</h1>
      <p className="mt-6 text-[15px] text-hint">Here’s what’s happening with your page today.</p>

      <ul className="mt-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <li><Stat label="Page visits" value="12,480" change="+8.2%" icon={<ChartIcon />} /></li>
        <li><Stat label="Subscribers" value="2,431" change="+56" icon={<TrendUpIcon />} /></li>
        <li><Stat label="Earned in October" value="₹38,600" change="+18%" icon={<WalletIcon />} /></li>
        <li><Stat label="Calls this week" value={String(activeCalls(bookings.calls, now).length + 2)} change="+2" icon={<CalendarIcon />} /></li>
      </ul>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          {pending > 0 && (
            <Link
              href="/bookings"
              className="group flex items-center gap-3.5 rounded-[14px] border border-[#f3dcb5] bg-[#fff8ec] p-4 leading-[normal] transition-colors hover:bg-[#fff4e5]"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-white text-[#b06810]">
                <BellIcon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink-900">
                  {pending} call request{pending > 1 ? "s" : ""} waiting for you
                </span>
                <span className="block text-[13px] text-body">Unanswered requests expire after 48 hours — fans are refunded automatically.</span>
              </span>
              <ChevronRightIcon className="size-4 text-body transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}

          <Card>
            <CardTitle action={<span className="text-xs text-[#8a8a96]">Today</span>}>Recent activity</CardTitle>
            <ul className="mt-2 divide-y divide-hairline">
              {ACTIVITY.map((a) => (
                <li key={a.who + a.what} className="flex items-center gap-3 py-3.5">
                  {a.photo ? (
                    <Image src={a.photo} alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e23744] text-sm font-bold text-white">{a.who.charAt(0)}</span>
                  )}
                  <p className="min-w-0 flex-1 text-[13px] text-body">
                    <span className="font-semibold text-ink-900">{a.who}</span> {a.what}
                    <span className="block text-xs text-[#8a8a96]">{a.when}</span>
                  </p>
                  {a.amount && <span className="shrink-0 rounded-full bg-[#eafaf0] px-2.5 py-1 text-xs font-semibold text-[#2e9260] tabular-nums">{a.amount}</span>}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle action={<Link href="/scheduling" className="text-[13px] font-semibold text-ink-900 hover:underline">Plan posts</Link>}>
              Your best post this week
            </CardTitle>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row">
              <Image src="/site-preview/feed/grapes.jpg" alt="" width={160} height={120} className="h-[120px] w-full rounded-xl object-cover sm:w-[160px]" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-900">Sunday market haul + what’s in my studio bag this week</p>
                <p className="mt-1 text-[13px] text-body">Posted Sunday · Public</p>
                <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                  {[["Views", "8.4K"], ["Likes", "1,214"], ["New subs", "38"]].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-surface py-2">
                      <dd className="text-base font-semibold text-ink-900 tabular-nums">{v}</dd>
                      <dt className="text-[11px] text-body">{k}</dt>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Card>
        </div>

        <aside className="flex flex-col gap-4 max-xl:order-first">
          {next && <NextCallCard call={next} now={now} />}

          <Card className="overflow-hidden p-0">
            <div className="relative h-[132px]">
              <Image src="/site-preview/hero.jpg" alt="" fill sizes="340px" className="object-cover" />
              <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#2e9260]">
                <span className="size-1.5 rounded-full bg-[#2e9260]" /> Live
              </span>
            </div>
            <div className="p-5">
              <p className="flex items-center gap-2 text-[13px] text-body">
                <GlobeIcon className="size-3.5" /> Your website
              </p>
              <p className="mt-1 truncate text-[15px] font-semibold text-ink-900">creators.app/{username}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a
                  href={`/${username}`}
                  target="_blank"
                  className="inline-flex h-[35px] items-center justify-center gap-1.5 rounded-[10px] bg-ink-900 text-[13px] font-semibold text-white transition-colors hover:bg-ink-800"
                >
                  <ArrowUpRightIcon className="size-3.5" /> Visit site
                </a>
                <button
                  type="button"
                  onClick={() => copy(`${location.origin}/${username}`, "Website link")}
                  className="h-[35px] rounded-[10px] border border-hairline text-[13px] font-semibold text-ink-900 transition-colors hover:bg-surface"
                >
                  Copy link
                </button>
              </div>
            </div>
          </Card>

          <Card>
            <p className="flex items-center gap-2 text-[13px] text-body">
              <LinkIcon className="size-3.5" /> Booking page
            </p>
            <p className="mt-1 truncate text-[15px] font-semibold text-ink-900">creator.link/{username}</p>
            <p className="mt-1.5 text-xs text-[#8a8a96]">Fans pick a time from your hours and send a request.</p>
            <div className="mt-4 flex gap-2">
              <a
                href={`/${username}/book`}
                target="_blank"
                className="inline-flex h-[35px] flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-hairline text-[13px] font-semibold text-ink-900 transition-colors hover:bg-surface"
              >
                <ArrowUpRightIcon className="size-3.5" /> Open
              </a>
              <Link href="/messages" className="inline-flex h-[35px] flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-hairline text-[13px] font-semibold text-ink-900 transition-colors hover:bg-surface">
                <ChatIcon className="size-3.5" /> Messages
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
