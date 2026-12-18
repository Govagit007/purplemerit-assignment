"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { PageHeader, Btn } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/toast";
import { ClockIcon, SparkleIcon } from "@/components/ui/icons";
import { Card, CardTitle, Tabs } from "./kit";

type Post = { id: string; day: number; time: string; title: string; kind: "Reel" | "Post" | "Story" | "Live"; img: string; access: "Public" | "Members" };

// Oct 5–11, 2026 (the demo week).
const WEEK = ["Mon 5", "Tue 6", "Wed 7", "Thu 8", "Fri 9", "Sat 10", "Sun 11"];
const POSTS: Post[] = [
  { id: "a", day: 0, time: "7:00 PM", title: "5-minute evening wind-down", kind: "Reel", img: "/site-preview/feed/pier.jpg", access: "Public" },
  { id: "b", day: 1, time: "8:30 AM", title: "What I eat before a morning flow", kind: "Post", img: "/site-preview/feed/berries.jpg", access: "Public" },
  { id: "c", day: 2, time: "6:00 PM", title: "Members-only: hip opener series, part 2", kind: "Reel", img: "/site-preview/feed/golden.jpg", access: "Members" },
  { id: "d", day: 3, time: "9:00 AM", title: "Q&A box — ask me anything", kind: "Story", img: "/site-preview/feed/book.jpg", access: "Public" },
  { id: "e", day: 4, time: "7:30 PM", title: "Live: slow morning routine", kind: "Live", img: "/site-preview/hero.jpg", access: "Members" },
  { id: "f", day: 6, time: "10:00 AM", title: "Sunday market haul", kind: "Post", img: "/site-preview/feed/grapes.jpg", access: "Public" },
];
const KIND: Record<Post["kind"], string> = { Reel: "bg-[#f1ecff] text-stat", Post: "bg-surface text-heading", Story: "bg-[#fff4e5] text-[#b06810]", Live: "bg-[#ffebeb] text-[#be2828]" };

export function Scheduling() {
  const [view, setView] = useState<"week" | "list">("week");
  const toast = useToast();

  return (
    <>
      <PageHeader
        title="Scheduling Posts"
        subtitle="Plan and schedule your posts."
        actions={
          <Btn size="head" className="h-10" onClick={() => toast("Composer opens here — drafts sync to Instagram and your site")}>
            New post
          </Btn>
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Tabs label="View" value={view} onChange={setView} options={[{ value: "week", label: "This week" }, { value: "list", label: "Queue" }]} />
        <p className="text-[13px] text-body">
          <span className="font-semibold text-ink-900">{POSTS.length} posts</span> scheduled · Oct 5 – 11
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        {view === "week" ? (
          <div className="animate-fade-in overflow-x-auto rounded-[14px] border border-hairline bg-white">
            <div className="grid min-w-[760px] grid-cols-7 divide-x divide-hairline">
              {WEEK.map((d, i) => (
                <div key={d} className={cn("min-h-[360px] p-2.5", i === 0 && "bg-[#fafaf8]")}>
                  <p className={cn("mb-2.5 text-xs font-semibold", i === 0 ? "text-ink-900" : "text-body")}>
                    {d}
                    {i === 0 && <span className="ml-1.5 rounded-full bg-ink-900 px-1.5 py-0.5 text-[10px] text-white">Today</span>}
                  </p>
                  {POSTS.filter((p) => p.day === i).map((p) => (
                    <div key={p.id} className="mb-2 overflow-hidden rounded-lg border border-hairline bg-white leading-[normal] shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
                      <Image src={p.img} alt="" width={100} height={64} className="h-16 w-full object-cover" />
                      <div className="p-2">
                        <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", KIND[p.kind])}>{p.kind}</span>
                        <p className="mt-1.5 line-clamp-2 text-[11px] font-medium text-ink-900">{p.title}</p>
                        <p className="mt-1 text-[10px] text-[#8a8a96]">{p.time}</p>
                      </div>
                    </div>
                  ))}
                  {i === 5 && (
                    <button type="button" onClick={() => toast("Saturday 9 AM is your best slot — composer opens here")} className="w-full rounded-lg border border-dashed border-hairline py-6 text-[11px] text-body transition-colors hover:border-field-hover hover:text-ink-900">
                      + Add post
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Card className="animate-fade-in p-0">
            <ul className="divide-y divide-hairline">
              {POSTS.map((p) => (
                <li key={p.id} className="flex items-center gap-3.5 px-5 py-3.5">
                  <Image src={p.img} alt="" width={56} height={56} className="size-14 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">{p.title}</p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-body">
                      <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", KIND[p.kind])}>{p.kind}</span>
                      <ClockIcon className="size-3" /> {WEEK[p.day]} · {p.time} · {p.access}
                    </p>
                  </div>
                  <Btn tone="outline" size="row" className="h-[33px] max-sm:hidden" onClick={() => toast(`“${p.title}” — editor opens here`)}>
                    Edit
                  </Btn>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <div className="flex flex-col gap-4">
          <Card>
            <CardTitle>Best times to post</CardTitle>
            <p className="mt-1 text-xs text-body">From your audience’s activity over the last 30 days.</p>
            <ul className="mt-4 flex flex-col gap-2.5 text-[13px]">
              {[["Sat", "9:00 AM", "Highest reach"], ["Wed", "6:00 PM", "Most saves"], ["Sun", "10:00 AM", "Most new subs"]].map(([d, t, why]) => (
                <li key={d} className="flex items-center gap-3 rounded-[10px] bg-surface px-3 py-2.5">
                  <span className="w-9 font-semibold text-ink-900">{d}</span>
                  <span className="text-heading tabular-nums">{t}</span>
                  <span className="ml-auto text-xs text-body">{why}</span>
                </li>
              ))}
            </ul>
          </Card>
          <p className="flex gap-2 rounded-[14px] bg-[#f6f3ff] p-4 text-xs leading-[18px] text-heading">
            <SparkleIcon className="mt-0.5 size-3.5 shrink-0 text-stat" />
            Saturday is empty — a members-only post there usually brings 20–30 new subscribers.
          </p>
        </div>
      </div>
    </>
  );
}
