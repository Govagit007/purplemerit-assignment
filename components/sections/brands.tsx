"use client";

import { useState } from "react";
import { PageHeader, Btn } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/toast";
import { CalendarIcon, SparkleIcon } from "@/components/ui/icons";
import { BrandMark, Card, Progress, Stat, Tabs } from "./kit";

type Stage = "new" | "active" | "done";
type Deal = {
  id: string; brand: string; color: string; campaign: string; budget: string; due: string;
  deliverables: string[]; summary: string; stage: Stage; progress?: number;
};

const DEALS: Deal[] = [
  { id: "zomato", brand: "Zomato", color: "#e23744", campaign: "Healthy bowls launch", budget: "₹45,000", due: "Oct 20 – 30", deliverables: ["1 Reel", "3 Stories", "Organic usage"], stage: "new", summary: "Budget matches your rate card. They want a morning-routine angle — fits your recent content. Recommended: accept." },
  { id: "lenskart", brand: "Lenskart", color: "#11a0a6", campaign: "Blue-light glasses · screen detox", budget: "₹38,000", due: "Nov 4 – 15", deliverables: ["1 Reel", "Link in bio · 7 days"], stage: "new", summary: "They loved your screen-time detox post. Asked for 30-day paid usage — I asked for +₹8,000 for that." },
  { id: "boat", brand: "boAt", color: "#1f1f1f", campaign: "Airdopes for workouts", budget: "₹22,000", due: "Oct 25", deliverables: ["2 Stories", "Discount code"], stage: "new", summary: "Below your usual rate for stories. Counter at ₹28,000 or ask for a long-term ambassador deal." },
  { id: "mamaearth", brand: "Mamaearth", color: "#2e9260", campaign: "Onion hair oil · autumn", budget: "₹60,000", due: "Shoot Oct 22", deliverables: ["2 Reels", "Brand call Oct 22"], stage: "active", progress: 0.35, summary: "Contract signed. Brief call booked for Oct 22, 2 PM." },
  { id: "nykaa", brand: "Nykaa", color: "#fc2779", campaign: "Self-care Sunday", budget: "₹32,000", due: "Draft due Oct 12", deliverables: ["1 Reel", "1 Carousel"], stage: "active", progress: 0.7, summary: "Draft reel shared; waiting on their feedback." },
  { id: "decathlon", brand: "Decathlon", color: "#0082c3", campaign: "Yoga mat range", budget: "₹28,000", due: "Paid Sep 28", deliverables: ["1 Reel"], stage: "done", summary: "Delivered and paid. 212K views, 4.1% engagement." },
];

export function Brands() {
  const [deals, setDeals] = useState(DEALS);
  const [tab, setTab] = useState<Stage>("new");
  const toast = useToast();
  const count = (s: Stage) => deals.filter((d) => d.stage === s).length;

  function move(id: string, stage: Stage | null, message: string) {
    const before = deals;
    setDeals((ds) => (stage ? ds.map((d) => (d.id === id ? { ...d, stage, progress: 0.05 } : d)) : ds.filter((d) => d.id !== id)));
    toast(message, { label: "Undo", onClick: () => setDeals(before) });
  }

  return (
    <>
      <PageHeader title="Brands & Work" subtitle="Collab requests and conversations your AI agent had with brands." />

      <ul className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <li><Stat label="Earned from brands · 2026" value="₹4,12,000" change="+32%" /></li>
        <li><Stat label="Open requests" value={String(count("new"))} /></li>
        <li><Stat label="Active deals" value={String(count("active"))} /></li>
        <li><Stat label="Avg. deal size" value="₹36,500" change="+11%" /></li>
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Deal stage"
          value={tab}
          onChange={setTab}
          options={[
            { value: "new", label: "New requests", count: count("new") },
            { value: "active", label: "Active", count: count("active") },
            { value: "done", label: "Completed", count: count("done") },
          ]}
        />
        <p className="flex items-center gap-1.5 text-xs text-body">
          <SparkleIcon className="size-3.5 text-stat" /> Your AI agent replies to brands in your voice and never accepts for you.
        </p>
      </div>

      <ul key={tab} className="mt-4 grid animate-fade-in grid-cols-1 gap-4 xl:grid-cols-2">
        {deals
          .filter((d) => d.stage === tab)
          .map((d) => (
            <li key={d.id}>
              <Card className="flex h-full flex-col gap-4">
                <div className="flex items-start gap-3">
                  <BrandMark name={d.brand} color={d.color} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-ink-900">{d.brand}</p>
                    <p className="text-[13px] text-body">{d.campaign}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[15px] font-semibold text-ink-900 tabular-nums">{d.budget}</p>
                    <p className="mt-0.5 flex items-center justify-end gap-1 text-xs text-body">
                      <CalendarIcon className="size-3" /> {d.due}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {d.deliverables.map((x) => (
                    <span key={x} className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-heading">{x}</span>
                  ))}
                </div>
                <p className="flex gap-2 rounded-[10px] bg-[#f6f3ff] px-3.5 py-3 text-xs leading-[18px] text-heading">
                  <SparkleIcon className="mt-0.5 size-3.5 shrink-0 text-stat" />
                  {d.summary}
                </p>
                {d.stage === "active" && d.progress !== undefined && (
                  <div>
                    <div className="flex justify-between text-xs text-body">
                      <span>Progress</span>
                      <span className="tabular-nums">{Math.round(d.progress * 100)}%</span>
                    </div>
                    <Progress value={d.progress} className="mt-1.5" />
                  </div>
                )}
                {d.stage === "new" && (
                  <div className="mt-auto flex flex-wrap justify-end gap-2.5 pt-1">
                    <Btn tone="outline" size="row" className="h-[35px]" onClick={() => move(d.id, null, `Declined ${d.brand} · your agent will reply politely`)}>
                      Decline
                    </Btn>
                    <Btn tone="outline" size="row" className="h-[35px]" onClick={() => toast(`Your agent will counter ${d.brand} with your rate card`)}>
                      Counter
                    </Btn>
                    <Btn size="row" className="h-[35px]" onClick={() => move(d.id, "active", `${d.brand} accepted · contract sent for e-sign`)}>
                      Accept
                    </Btn>
                  </div>
                )}
              </Card>
            </li>
          ))}
        {count(tab) === 0 && (
          <li className="rounded-[14px] border border-dashed border-hairline p-10 text-center text-sm text-body xl:col-span-2">
            Nothing here yet — your AI agent will bring new brand requests to this tab.
          </li>
        )}
      </ul>
    </>
  );
}
