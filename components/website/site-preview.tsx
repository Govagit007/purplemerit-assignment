"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Profile } from "@/lib/flow-store";
import { cn } from "@/lib/cn";

/**
 * The creator's site as it will look, inside a browser frame. It is laid out at the design's full
 * 1440px width (all sizes below are design px) and scaled to fit, so it stays exact at any frame size.
 * Posts, bio and plans are starter content; name, photo, URL, colour and font are the creator's.
 */
const SITE_WIDTH = 1440;
const SITE_HEIGHT = 3704;
const ICONS = "/site-preview/icons";

type SitePreviewProps = { profile: Profile; accent: string; font: string; className?: string };

export function SitePreview({ profile, accent, font, className }: SitePreviewProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(791 / SITE_WIDTH);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(el.clientWidth / SITE_WIDTH));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={cn(
        // The border is drawn over the content (like Figma's inside stroke) so the site gets the full 791px.
        "relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgb(0_0_0/0.08)]",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl after:border after:border-field",
        className,
      )}
    >
      <div aria-hidden className="flex h-11 shrink-0 items-center gap-2 bg-chip pl-4">
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="rounded-full bg-white px-3 py-[5px] text-xs leading-[normal] text-hint">
          creators.app/{profile.username}
        </span>
      </div>

      <div
        ref={viewport}
        tabIndex={0}
        role="region"
        aria-label="Website preview"
        className="site-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-inset"
      >
        <div style={{ height: SITE_HEIGHT * scale }}>
          <div
            className="origin-top-left will-change-transform"
            style={{ width: SITE_WIDTH, transform: `scale(${scale})`, fontFamily: font, "--accent": accent } as CSSProperties}
          >
            <Site profile={profile} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The live site at creators.app/<username>: the same document as the preview, at its real 1440px
 * width on desktop and scaled down to fit narrower screens (it's a fixed-layout page by design).
 */
export function PublicSite({ profile, accent, font, bookHref }: { profile: Profile; accent: string; font: string; bookHref: string }) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(1, document.documentElement.clientWidth / SITE_WIDTH));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <div className="overflow-hidden" style={{ height: SITE_HEIGHT * scale }}>
      <div
        className="mx-auto origin-top-left"
        style={{ width: SITE_WIDTH, transform: scale < 1 ? `scale(${scale})` : undefined, fontFamily: font, "--accent": accent } as CSSProperties}
      >
        <LiveSite.Provider value>
          <Site profile={profile} bookHref={bookHref} />
        </LiveSite.Provider>
      </div>
    </div>
  );
}

/** True on the live site: its buttons become real links; in the onboarding preview they stay static. */
const LiveSite = createContext(false);

/** Visitors need a fan account to log in, join, subscribe or set reminders, so these all start sign-up. */
function Cta({ className, label, children }: { className: string; label?: string; children: ReactNode }) {
  const live = useContext(LiveSite);
  if (!live) return <span className={className}>{children}</span>;
  return (
    <Link href="/signin" aria-label={label} className={cn(className, "transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2 focus-visible:outline-none")}>
      {children}
    </Link>
  );
}

function Site({ profile, bookHref }: { profile: Profile; bookHref?: string }) {
  const name = `${profile.firstName} ${profile.lastName}`.trim();
  return (
    <div className="relative bg-white leading-[normal] text-heading transition-[color] [&_*]:transition-[background-color,border-color] [&_*]:duration-300">
      <header className="sticky top-0 z-10 h-[72px] border-b border-field bg-white text-[16px] font-semibold">
        <span className="absolute top-6 left-10 text-heading">Home</span>
        <span className="absolute top-12 left-10 h-0.5 w-[45px] bg-heading" />
        <span className="absolute top-6 left-[117px] text-body">Exclusive</span>
        <Cta className="absolute top-8 left-[1196px] rounded-md">Log In</Cta>
        <Cta className="absolute top-4 left-[1266px] flex h-[49px] items-center rounded-lg bg-(--accent) px-6 leading-6 text-white">
          Join
        </Cta>
        <Cta label="Message" className="absolute top-[18px] left-[1364px] flex size-9 items-center justify-center rounded-full bg-social">
          <Icon src="paper-plane.svg" size={16} />
        </Cta>
      </header>

      <div className="ml-20 flex items-start gap-[23px] pt-[30px]">
        <ProfileColumn name={name} avatarUrl={profile.avatarUrl} bookHref={bookHref} />
        <Feed />
        <SideColumn />
      </div>

      <Footer name={name} username={profile.username} />
    </div>
  );
}

function ProfileColumn({ name, avatarUrl, bookHref }: { name: string; avatarUrl: string; bookHref?: string }) {
  const Name = useContext(LiveSite) ? "h1" : "span";
  return (
    <div className="flex w-96 shrink-0 flex-col gap-[25px] py-5">
      <div className="relative h-[622px] overflow-hidden rounded-t-[24px] rounded-b-2xl bg-chip">
        <div className="relative h-[400px] overflow-hidden rounded-[24px]">
          <Image src="/site-preview/hero.jpg" alt="" fill sizes="384px" className="object-cover" />
          <span className="absolute top-[205px] left-0 h-[346px] w-[383px] bg-linear-to-b from-black/0 to-black/60" />
        </div>
        <div className="absolute top-[347px] left-[22px] flex w-[340px] flex-col items-center gap-[15px]">
          <div className="flex flex-col items-center gap-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- the creator's own (data URL) photo */}
            <img
              src={avatarUrl || "/site-preview/avatar.jpg"}
              alt=""
              className="size-[108px] rounded-full border-[3px] border-(--accent) bg-white object-cover"
            />
            <span className="flex items-center gap-1.5">
              {/* On the real public site the creator's name is the page heading; in the onboarding preview it isn't. */}
              <Name className="text-[22px] font-semibold">{name}</Name>
              <Icon src="seal-check.svg" size={19} />
            </span>
          </div>
          <p className="text-center text-sm text-body">
            Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels
            good, one mindful step at a time <span className="font-semibold text-(--accent)">see more</span>
          </p>
          <div className="flex gap-2.5 text-[16px] font-semibold">
            {bookHref ? (
              <Link
                href={bookHref}
                className="-mt-px flex h-[49px] w-[165px] items-center justify-center rounded-lg bg-(--accent) leading-6 text-white transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Send Enquiry
              </Link>
            ) : (
              <span className="-mt-px flex h-[49px] w-[165px] items-center justify-center rounded-lg bg-(--accent) leading-6 text-white">
                Send Enquiry
              </span>
            )}
            <span className="flex h-12 w-[165px] items-center justify-center gap-[5px] rounded-xl border border-field bg-white">
              Connect
              <Icon src="caret-down.svg" size={14} />
            </span>
          </div>
        </div>
      </div>

      <div className="flex h-[144px] flex-col gap-[18px] overflow-hidden rounded-2xl bg-chip p-3">
        <span className="h-6 text-[18px] font-semibold">Highlights</span>
        <div className="flex gap-2">
          {HIGHLIGHTS.map(([label, src]) => (
            <span key={label} className="flex w-[60px] shrink-0 flex-col gap-1.5">
              <Image src={src} alt="" width={60} height={60} sizes="60px" className="size-[60px] rounded-xl object-cover" />
              <span className="text-center text-[10px] font-medium text-body">{label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const HIGHLIGHTS = [
  ["Yoga", "/site-preview/hero.jpg"],
  ["Recipes", "/site-preview/feed/berries.jpg"],
  ["Studio", "/site-preview/feed/studio.jpg"],
  ["Q&A", "/site-preview/feed/book.jpg"],
  ["Travel", "/site-preview/feed/travel.jpg"],
  ["Tips", "/site-preview/feed/coffee.jpg"],
] as const;

const Rule = () => <span className="h-px bg-divider" />;

function Feed() {
  return (
    <div className="flex w-[550px] shrink-0 flex-col gap-3.5 pt-5">
      <div className="flex gap-2.5 text-sm font-semibold">
        <span className="rounded-[18px] bg-heading px-4 py-[9px] text-white">All</span>
        <span className="rounded-[18px] border border-field px-4 py-[9px] text-body">Members Only</span>
        <span className="rounded-[18px] border border-field px-4 py-[9px] text-body">Public</span>
      </div>
      <span className="h-6 text-[15px] font-semibold">Recent</span>

      <Post
        meta={
          <span className="flex items-center gap-[7px] text-[13px] text-hint">
            <span className="flex items-center gap-[5px] font-semibold">
              <Icon src="push-pin.svg" size={13} />
              Pinned
            </span>
            1h ago
          </span>
        }
        loose
        caption="Sunday market haul + what’s in my studio bag this week"
      >
        <Grid big="w-[319px]" cells={4} more={3} photos={["grapes", "berries", "coffee", "book", "mug"]} />
      </Post>
      <Rule />
      <Post meta="2h ago">
        <p className="leading-5 font-medium">
          Three things I wish someone told me before my first year of teaching yoga: your body will not look like your
          students’ bodies, rest is a practice not a reward, and the...
        </p>
        <span className="mt-[9px] text-[13px] font-semibold text-ink-900">see more</span>
      </Post>
      <Rule />
      <Post meta="5h ago" caption="First shoot in the new studio">
        <Grid big="w-[319px]" cells={2} photos={["golden", "flowers", "blossom"]} />
      </Post>
      <Rule />
      <Post meta="18h ago" caption="Quick tip: a 2-minute breath reset before class">
        <div className="relative mx-auto flex h-[440px] w-[248px] items-center justify-center overflow-hidden rounded-2xl bg-[#242429]">
          <Image src="/site-preview/feed/pier.jpg" alt="" fill sizes="248px" className="object-cover" />
          <span className="absolute inset-0 bg-black/25" />
          <PlayButton />
          <Duration className="right-[13px] bottom-3">0:48</Duration>
        </div>
      </Post>
      <Rule />
      <Post meta="20h ago" badge={<Badge className="bg-[#e6ecff] text-[#3753ca]">New Post</Badge>}>
        <p className="leading-5 font-medium">“30-day mobility challenge starts Monday — who’s in?”</p>
      </Post>
      <Rule />
      <Post
        meta="2 days ago"
        badge={
          <Badge className="bg-[#fce9e9] text-[#9c2227]">
            <Icon src="lock-ppv.svg" size={11} />
            PPV
          </Badge>
        }
        caption="Full studio walkthrough + gear list (members bonus cut)"
      >
        <div className="relative h-[309px] overflow-hidden rounded-2xl bg-[#242429]">
          <Image src="/site-preview/feed/studio.jpg" alt="" fill sizes="550px" className="object-cover" />
          <span className="absolute inset-0 bg-black/42" />
          <Icon src="lock.svg" size={24} className="absolute top-[115px] left-[263px]" />
          <Unlock className="absolute top-[151px] left-[217px]" />
          <Duration className="top-4 left-4">16:9</Duration>
          <Duration className="right-[17px] bottom-[13px]">0:32</Duration>
        </div>
      </Post>
      <Rule />
      <Post meta="2d ago" caption="Which class should I film next week?">
        <div className="flex flex-col gap-2.5 text-sm font-medium">
          <PollOption label="Morning Flow" percent={62} fill={360} />
          <PollOption label="Yin & Restore" percent={38} fill={220} />
        </div>
      </Post>
      <Rule />
      <Post
        meta="4 days ago"
        badge={<Badge className="bg-[#fcf2e0] text-[#8a5b0a]">Members</Badge>}
        caption="Behind the scenes prepping for next month’s workshop"
      >
        <Grid big="w-[319px]" cells={4} locked photos={["workshop", "bloom", "field", "wheat", "meadow"]} />
      </Post>
      <Rule />
      <Post meta="4d ago" caption="Voice note: staying consistent when motivation dips">
        <div className="flex h-[60px] items-center rounded-[14px] bg-divider pr-[9px] pl-[11px]">
          <span className="flex size-[38px] items-center justify-center rounded-full bg-heading">
            <Icon src="play-white.svg" size={14} />
          </span>
          <span className="ml-[15px] flex flex-1 items-center gap-[5px]">
            {WAVEFORM.map((h, i) => (
              <span key={i} className="w-[3px] rounded-[2px] bg-hint" style={{ height: h }} />
            ))}
          </span>
          <span className="text-[13px] font-semibold text-body">1:12</span>
        </div>
      </Post>
      <Rule />
      <Post meta="6d ago" caption="Slow mornings: coffee before the mat">
        <Image
          src="/site-preview/flatlay.jpg"
          alt=""
          width={550}
          height={280}
          sizes="550px"
          className="h-[280px] w-[550px] rounded-2xl object-cover"
        />
      </Post>
      <Rule />
    </div>
  );
}

// Bar heights of the voice note, from the design.
const WAVEFORM = [6, 20, 28, 25, 13, 14, 25, 28, 20, 6, 20, 28, 25, 13, 14, 25, 28, 20, 7, 21, 28, 25, 13, 14, 26, 27, 19, 7, 21, 28, 24, 12, 15, 26];

type PostProps = { meta: ReactNode; badge?: ReactNode; caption?: string; loose?: boolean; children: ReactNode };

/** One feed item: meta row, media, caption. Spacing follows the design (the pinned post is a little airier). */
function Post({ meta, badge, caption, loose, children }: PostProps) {
  return (
    <article className="flex flex-col pb-[9px]">
      <div className={cn("flex items-center justify-between", badge ? "h-[23px]" : "h-5")}>
        {typeof meta === "string" ? <span className="text-[13px] text-hint">{meta}</span> : meta}
        {badge}
      </div>
      <div className={cn("flex flex-col", loose ? "mt-3" : badge ? "mt-[5px]" : "mt-2")}>{children}</div>
      {caption && <p className={cn("h-5 leading-5 font-medium", loose ? "mt-3" : "mt-4")}>{caption}</p>}
    </article>
  );
}

function Badge({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={cn("flex items-center gap-1 rounded-[7px] px-[9px] py-1 text-[11px] font-semibold", className)}>
      {children}
    </span>
  );
}

/** Media grid: a large tile and 2 or 4 smaller ones, with an optional "+N" tile or members-only lock. */
function Grid({ big, cells, more, locked, photos }: { big: string; cells: 2 | 4; more?: number; locked?: boolean; photos: string[] }) {
  return (
    <div className="flex h-[340px] gap-[3px] overflow-hidden rounded-2xl">
      <Tile className={big} src={photos[0]} locked={locked}>
        {locked && <Unlock lock className="absolute" />}
      </Tile>
      <div className={cn("grid flex-1 gap-[3px]", cells === 4 ? "grid-cols-2 grid-rows-2" : "grid-rows-2")}>
        {Array.from({ length: cells }, (_, i) => (
          <Tile key={i} src={photos[i + 1]} locked={locked}>
            {more && i === cells - 1 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-2xl font-semibold text-white">
                +{more}
              </span>
            )}
          </Tile>
        ))}
      </div>
    </div>
  );
}

function Tile({ className, src, locked, children }: { className?: string; src: string; locked?: boolean; children?: ReactNode }) {
  return (
    <div className={cn("relative flex items-center justify-center bg-[#d0cecb]", className)}>
      <Image src={`/site-preview/feed/${src}.jpg`} alt="" fill sizes="320px" className={cn("object-cover", locked && "blur-[6px]")} />
      {locked && <span className="absolute inset-0 bg-black/42" />}
      {children}
    </div>
  );
}

function Unlock({ lock, className }: { lock?: boolean; className?: string }) {
  return (
    <span className={cn("flex h-[38px] items-center gap-1.5 rounded-[10px] bg-white px-4 text-sm font-semibold", className)}>
      {lock && <Icon src="lock-dark.svg" size={14} />}
      Unlock · ₹99
    </span>
  );
}

function Duration({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={cn("absolute rounded-[7px] bg-black/55 px-[9px] py-1 text-xs font-semibold text-white", className)}>
      {children}
    </span>
  );
}

function PlayButton() {
  return (
    <span className="relative flex size-[52px] items-center justify-center">
      <Icon src="video-camera.svg" size={26} className="absolute top-[13px] left-[13px]" />
      <span className="absolute inset-0 rounded-full bg-white/92" />
      <Icon src="play.svg" size={18} className="relative left-0.5" />
    </span>
  );
}

function PollOption({ label, percent, fill }: { label: string; percent: number; fill: number }) {
  return (
    <div className="relative flex h-10 items-center justify-between overflow-hidden rounded-[10px] bg-divider pr-2 pl-3.5">
      <span className="absolute inset-y-0 left-0 rounded-[10px] bg-(--accent)/14" style={{ width: fill }} />
      <span className="relative">{label}</span>
      <span className="relative text-[13px] font-semibold text-body">{percent}%</span>
    </div>
  );
}

function SideColumn() {
  return (
    <div className="flex w-[300px] shrink-0 flex-col pt-5">
      <div className="relative h-[280px] overflow-hidden rounded-[24px] bg-linear-135 from-(--accent) to-[#1f192f] p-5 text-white">
        <span className="absolute -top-20 left-40 size-[220px] rounded-full bg-white/8" />
        <span className="relative flex w-fit items-center gap-1.5 rounded-lg bg-white/16 px-2.5 py-[5px] text-[11px] font-semibold">
          <span className="size-1.5 rounded-full bg-[#ff6666]" />
          UPCOMING EVENT
        </span>
        {/* The design overlaps the date and the button; they are stacked here instead. */}
        <div className="absolute bottom-5 left-5">
          <p className="text-[20px] leading-[25.5px] font-semibold whitespace-pre-line">
            {"Live Q&A: Building a\nSlow Morning Routine"}
          </p>
          <p className="mt-[15px] text-[13px] text-white/75">Sun, Oct 11 · 7:00 PM</p>
          <Cta className="mt-2.5 flex w-fit rounded-[10px] bg-white px-4 py-[9px] text-[13px] font-semibold text-heading">
            Set Reminder
          </Cta>
        </div>
      </div>
      <div aria-hidden className="mt-2 flex justify-center gap-1.5">
        <span className="h-1.5 w-4 rounded-full bg-heading" />
        <span className="size-1.5 rounded-full bg-field" />
        <span className="size-1.5 rounded-full bg-field" />
      </div>

      <div className="mt-[25px] flex h-6 items-center justify-between">
        <span className="text-[18px] font-semibold">Subscriptions</span>
        <Cta className="rounded-md text-[13px] font-semibold text-ink-900">View all ›</Cta>
      </div>
      <Plan name="Community" price="₹199" perks="Community posts & Lives" className="mt-[13px] h-[180px] gap-[9px]" />
      <Plan name="Inner Circle" price="₹599" perks="Everything + 1:1 access" className="mt-[13px] h-[175px] gap-1.5" />
    </div>
  );
}

function Plan({ name, price, perks, className }: { name: string; price: string; perks: string; className: string }) {
  return (
    <div className={cn("flex flex-col rounded-2xl border border-field bg-chip p-5", className)}>
      <span className="text-[16px] font-semibold">{name}</span>
      <span className="-mt-1 flex items-baseline gap-0.5">
        <span className="text-[22px] font-semibold">{price}</span>
        <span className="text-[13px] text-hint">/mo</span>
      </span>
      <span className="text-[13px] text-body">{perks}</span>
      <Cta label={`Subscribe to ${name}`} className="flex h-[49px] items-center justify-center rounded-lg bg-(--accent) text-[16px] leading-6 font-semibold text-white">
        Subscribe
      </Cta>
    </div>
  );
}

function Footer({ name, username }: { name: string; username: string }) {
  return (
    <footer className="mt-[82px] h-[172px] border-t border-field px-20 pt-8">
      <div className="flex h-8 items-center text-sm font-semibold">
        <Icon src="lightning.svg" size={16} />
        <span className="ml-2 text-body">Powered by Creators.app</span>
        <span className="ml-auto flex gap-3">
          <Icon src="instagram.svg" size={20} />
          <Icon src="youtube.svg" size={20} />
          <Icon src="tiktok.svg" size={20} />
        </span>
        <span className="ml-5">2.4K Subscribers</span>
      </div>
      <div className="mt-6 h-px bg-divider" />
      <div className="mt-[17px] flex items-center justify-between">
        <span className="mt-[10px] text-[13px] text-hint">
          © 2026 {name} · creators.app/{username}
        </span>
        <Cta className="rounded-[10px] border border-field bg-chip px-5 py-[11px] text-sm font-semibold">
          Create your own website
        </Cta>
      </div>
    </footer>
  );
}

function Icon({ src, size, className }: { src: string; size: number; className?: string }) {
  return <Image src={`${ICONS}/${src}`} alt="" width={size} height={size} unoptimized className={cn("shrink-0", className)} />;
}
