"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/dashboard/ui";
import { ChartIcon, TrendUpIcon, WalletIcon, CalendarIcon } from "@/components/ui/icons";
import { AreaChart, BarList, Card, CardTitle, Stat, Tabs } from "./kit";

type Range = "7" | "30" | "90";
const RANGES = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
] as const;

// Sample traffic: a steady climb with a weekend lift, deterministic so it reads the same on every visit.
function visits(days: number) {
  const end = new Date(2026, 9, 5);
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (days - 1 - i));
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 1.22 : 1;
    const wave = 1 + 0.08 * Math.sin(i * 1.7) + 0.05 * Math.cos(i * 0.6);
    const y = Math.round((1250 + i * (900 / days)) * weekend * wave);
    return { x: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), y };
  });
}

const SUMMARY: Record<Range, { visits: string; subs: string; earn: string; calls: string; change: [string, string, string, string] }> = {
  "7": { visits: "12,480", subs: "+56", earn: "₹11,200", calls: "6", change: ["+8.2%", "+12%", "+18%", "+2"] },
  "30": { visits: "48,920", subs: "+231", earn: "₹38,600", calls: "21", change: ["+14%", "+9%", "+22%", "+5"] },
  "90": { visits: "1,31,400", subs: "+702", earn: "₹1,02,350", calls: "58", change: ["+31%", "+26%", "+40%", "+17"] },
};

const SOURCES = [
  { label: "Instagram bio link", value: 61 },
  { label: "YouTube description", value: 18 },
  { label: "Direct & WhatsApp", value: 12 },
  { label: "Google search", value: 6 },
  { label: "Other", value: 3 },
];
const CITIES = [
  { label: "Mumbai", value: 24 },
  { label: "Bengaluru", value: 19 },
  { label: "Delhi NCR", value: 16 },
  { label: "Pune", value: 9 },
  { label: "Hyderabad", value: 7 },
];
const POSTS = [
  { title: "Sunday market haul + studio bag", img: "/site-preview/feed/grapes.jpg", views: "8.4K", likes: "1,214", subs: 38, access: "Public" },
  { title: "Live Q&A: Building a slow morning routine", img: "/site-preview/hero.jpg", views: "5.1K", likes: "902", subs: 61, access: "Members" },
  { title: "Three things I wish I knew in year one", img: "/site-preview/feed/book.jpg", views: "3.9K", likes: "644", subs: 22, access: "Public" },
];

export function Analytics() {
  const [range, setRange] = useState<Range>("30");
  const points = useMemo(() => visits(Number(range)), [range]);
  const s = SUMMARY[range];

  return (
    <>
      <PageHeader
        title="Analytics"
        subtitle="How your page, posts and calls are performing."
        actions={<Tabs label="Date range" value={range} onChange={setRange} options={RANGES} />}
      />

      <ul className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <li><Stat label="Page visits" value={s.visits} change={s.change[0]} icon={<ChartIcon />} /></li>
        <li><Stat label="New subscribers" value={s.subs} change={s.change[1]} icon={<TrendUpIcon />} /></li>
        <li><Stat label="Earnings" value={s.earn} change={s.change[2]} icon={<WalletIcon />} /></li>
        <li><Stat label="Calls completed" value={s.calls} change={s.change[3]} icon={<CalendarIcon />} /></li>
      </ul>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardTitle action={<span className="text-xs text-[#8a8a96]">Hover for daily numbers</span>}>Page visits</CardTitle>
          <div key={range} className="mt-4 animate-fade-in">
            <AreaChart points={points} format={(n) => n.toLocaleString("en-IN")} label={`Daily page visits, last ${range} days`} />
          </div>
        </Card>
        <Card>
          <CardTitle>Where visitors come from</CardTitle>
          <div className="mt-5">
            <BarList rows={SOURCES} format={(n) => `${n}%`} />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-0">
          <div className="p-5 pb-3">
            <CardTitle>Top posts</CardTitle>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[13px]">
              <thead className="border-y border-hairline bg-surface text-xs text-body">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Post</th>
                  <th className="px-3 py-2.5 text-right font-medium">Views</th>
                  <th className="px-3 py-2.5 text-right font-medium">Likes</th>
                  <th className="px-5 py-2.5 text-right font-medium">New subs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {POSTS.map((p) => (
                  <tr key={p.title} className="transition-colors hover:bg-[#fafaf8]">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3">
                        <Image src={p.img} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-cover" />
                        <span>
                          <span className="block font-medium text-ink-900">{p.title}</span>
                          <span className="text-xs text-[#8a8a96]">{p.access}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right text-heading tabular-nums">{p.views}</td>
                    <td className="px-3 py-3 text-right text-heading tabular-nums">{p.likes}</td>
                    <td className="px-5 py-3 text-right font-semibold text-[#2e9260] tabular-nums">+{p.subs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardTitle>Top cities</CardTitle>
          <div className="mt-5">
            <BarList rows={CITIES} format={(n) => `${n}%`} />
          </div>
        </Card>
      </div>
    </>
  );
}
