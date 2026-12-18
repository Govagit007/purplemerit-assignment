"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { useFlow } from "@/lib/flow-store";
import { PageHeader, Btn } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/toast";
import { BookIcon, CheckIcon, ClockIcon, VideoIcon } from "@/components/ui/icons";
import { Card, CardTitle, Progress, Tabs } from "./kit";

type Topic = "all" | "grow" | "earn" | "brands";
const COURSES = [
  { id: "c1", topic: "earn", title: "Pricing your 1:1 calls", lessons: 6, mins: 24, done: 6, img: "/site-preview/feed/cafe.jpg", tag: "Completed" },
  { id: "c2", topic: "brands", title: "Writing a media kit brands say yes to", lessons: 8, mins: 35, done: 3, img: "/site-preview/feed/workshop.jpg" },
  { id: "c3", topic: "grow", title: "Turning followers into members", lessons: 10, mins: 48, done: 0, img: "/site-preview/feed/golden.jpg", tag: "Popular" },
  { id: "c4", topic: "grow", title: "Reels that bring subscribers, not just views", lessons: 7, mins: 30, done: 0, img: "/site-preview/feed/pier.jpg", tag: "New" },
  { id: "c5", topic: "earn", title: "Bundles & one-off unlocks", lessons: 5, mins: 19, done: 0, img: "/site-preview/feed/berries.jpg" },
  { id: "c6", topic: "brands", title: "Negotiating usage rights", lessons: 4, mins: 16, done: 0, img: "/site-preview/feed/studio.jpg" },
] as const;

export function Learn() {
  const flow = useFlow();
  const toast = useToast();
  const [topic, setTopic] = useState<Topic>("all");
  const username = flow?.profile?.username ?? "aanya";
  const current = COURSES[1];

  async function copyInvite() {
    const url = `${location.origin}/signin?ref=${username}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Invite link copied");
    } catch {
      toast(`Copy this link: ${url}`);
    }
  }

  return (
    <>
      <PageHeader title="Learn & Earn" subtitle="Guides to grow your page and income." />

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl sm:h-[132px] sm:w-[200px]">
            <Image src={current.img} alt="" fill sizes="200px" className="object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/25">
              <span className="flex size-11 items-center justify-center rounded-full bg-white/95 text-ink-900">
                <VideoIcon className="size-5" />
              </span>
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-[0.6px] text-body uppercase">Continue learning</p>
            <p className="mt-1.5 text-lg font-semibold text-ink-900">{current.title}</p>
            <p className="mt-1 text-[13px] text-body">
              Lesson {current.done + 1} of {current.lessons} · “Showing results, not follower counts”
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Progress value={current.done / current.lessons} className="flex-1" />
              <span className="text-xs text-body tabular-nums">{Math.round((current.done / current.lessons) * 100)}%</span>
            </div>
            <Btn size="row" className="mt-4 h-[35px]" onClick={() => toast("Lesson 4 · 6 min — player opens here")}>
              Resume lesson
            </Btn>
          </div>
        </Card>

        <div className="flex flex-col gap-3 rounded-[14px] bg-night p-5 leading-[normal] text-white">
          <p className="text-xs font-semibold tracking-[0.6px] text-[#aaa8b4] uppercase">Refer a creator</p>
          <p className="text-lg font-semibold">Earn ₹500 for every creator you invite</p>
          <p className="text-[13px] text-[#c8c7d0]">They get their first month of Pro free. You’re paid once they make their first ₹1,000.</p>
          <div className="mt-1 flex items-center gap-3 text-[13px]">
            <span className="rounded-full bg-[#2e2d34] px-2.5 py-1 text-[#c8c7d0]">3 joined</span>
            <span className="font-semibold text-white">₹1,500 earned</span>
          </div>
          <Btn tone="inverse" size="row" className="mt-auto h-[35px]" onClick={copyInvite}>
            Copy invite link
          </Btn>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <CardTitle>All guides</CardTitle>
        <Tabs
          label="Topic"
          value={topic}
          onChange={setTopic}
          options={[
            { value: "all", label: "All" },
            { value: "grow", label: "Grow" },
            { value: "earn", label: "Earn" },
            { value: "brands", label: "Brands" },
          ]}
        />
      </div>
      <ul key={topic} className="mt-4 grid animate-fade-in grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {COURSES.filter((c) => topic === "all" || c.topic === topic).map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => toast(`“${c.title}” — ${c.lessons} lessons, opens here`)}
              className="group block w-full overflow-hidden rounded-[14px] border border-hairline bg-white text-left leading-[normal] transition-shadow hover:shadow-[0_6px_20px_-12px_rgb(0_0_0/0.25)]"
            >
              <span className="relative block h-36 overflow-hidden">
                <Image src={c.img} alt="" fill sizes="360px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                {"tag" in c && (
                  <span className={cn("absolute top-3 left-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold", c.tag === "Completed" ? "bg-[#eafaf0] text-[#2e9260]" : "bg-white text-ink-900")}>
                    {c.tag === "Completed" && <CheckIcon className="size-3" />}
                    {c.tag}
                  </span>
                )}
              </span>
              <span className="block p-4">
                <span className="block text-sm font-semibold text-ink-900">{c.title}</span>
                <span className="mt-2 flex items-center gap-3 text-xs text-body">
                  <span className="flex items-center gap-1"><BookIcon className="size-3" /> {c.lessons} lessons</span>
                  <span className="flex items-center gap-1"><ClockIcon className="size-3" /> {c.mins} min</span>
                </span>
                {c.done > 0 && c.done < c.lessons && <Progress value={c.done / c.lessons} className="mt-3" />}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
