"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { useFlow } from "@/lib/flow-store";
import { PageHeader } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/toast";
import { BoltIcon, ChatIcon, LinkIcon, TrendUpIcon } from "@/components/ui/icons";
import { Card, CardTitle, Stat, Switch } from "./kit";

type Rule = { id: string; name: string; trigger: string; keywords: string[]; reply: (u: string) => string; on: boolean; sent: number };

const RULES: Rule[] = [
  { id: "book", name: "Send my booking link", trigger: "When a DM contains", keywords: ["call", "book", "1:1"], on: true, sent: 412,
    reply: (u) => `Hey! 💛 You can book a 1:1 video or voice call with me here: creator.link/${u} — I approve every request personally.` },
  { id: "price", name: "Share my rates", trigger: "When a DM contains", keywords: ["price", "rate", "collab"], on: true, sent: 186,
    reply: () => "Thanks for reaching out! Brand collabs start at ₹22,000 — my AI agent will share my media kit and availability in a moment." },
  { id: "welcome", name: "Welcome new followers", trigger: "When someone follows you", keywords: [], on: true, sent: 1294,
    reply: (u) => `Welcome to the fam 🌿 My free 7-day morning flow is on creators.app/${u} — say hi anytime!` },
  { id: "comment", name: "Reply to reel comments", trigger: "When a comment contains", keywords: ["routine", "playlist"], on: false, sent: 0,
    reply: () => "Sent you the full routine in DMs! ✨" },
];

export function DmAutomation() {
  const flow = useFlow();
  const toast = useToast();
  const [rules, setRules] = useState(RULES);
  const [selected, setSelected] = useState(RULES[0].id);
  const username = flow?.profile?.username ?? "aanya";
  const rule = rules.find((r) => r.id === selected)!;

  return (
    <>
      <PageHeader title="DM Automation" subtitle="Auto-replies that turn DMs into bookings." />

      <ul className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <li><Stat label="DMs answered · 30 days" value="1,892" change="+24%" icon={<ChatIcon />} /></li>
        <li><Stat label="Booking links sent" value="412" change="+31" icon={<LinkIcon />} /></li>
        <li><Stat label="Bookings from DMs" value="37" change="+9" icon={<TrendUpIcon />} /></li>
        <li><Stat label="Avg. reply time" value="4 sec" icon={<BoltIcon />} /></li>
      </ul>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-0">
          <div className="p-5 pb-2">
            <CardTitle>Automations</CardTitle>
          </div>
          <ul className="divide-y divide-hairline">
            {rules.map((r) => (
              <li key={r.id} className={cn("flex items-start gap-4 px-5 py-4 transition-colors", r.id === selected && "bg-[#fafaf8]")}>
                <button type="button" onClick={() => setSelected(r.id)} className="min-w-0 flex-1 text-left">
                  <p className="text-sm font-semibold text-ink-900">{r.name}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-body">
                    {r.trigger}
                    {r.keywords.map((k) => (
                      <span key={k} className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[11px] text-heading">{k}</span>
                    ))}
                  </p>
                  <p className="mt-2 line-clamp-1 text-[13px] text-body">“{r.reply(username)}”</p>
                  <p className="mt-2 text-[11px] text-[#8a8a96]">{r.on ? `${r.sent.toLocaleString("en-IN")} replies sent this month` : "Paused"}</p>
                </button>
                <Switch
                  label={`${r.name} ${r.on ? "on" : "off"}`}
                  checked={r.on}
                  onChange={(on) => {
                    setRules((rs) => rs.map((x) => (x.id === r.id ? { ...x, on } : x)));
                    toast(`${r.name} ${on ? "turned on" : "paused"}`);
                  }}
                />
              </li>
            ))}
          </ul>
        </Card>

        <aside className="xl:sticky xl:top-10">
          <p className="mb-3 text-[13px] font-medium text-body">Preview · {rule.name}</p>
          <div className="mx-auto w-full max-w-[300px] rounded-[36px] border-[6px] border-ink-900 bg-white p-3 shadow-[0_12px_32px_rgb(0_0_0/0.12)]">
            <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-ink-900" />
            <p className="border-b border-hairline pb-2 text-center text-xs font-semibold text-ink-900">@{username}</p>
            <div key={rule.id} className="flex min-h-[260px] animate-fade-in flex-col justify-end gap-2.5 py-3 text-[13px] leading-[18px]">
              <p className="max-w-[80%] self-start rounded-2xl rounded-bl-md bg-surface px-3 py-2 text-ink-900">
                {rule.id === "welcome" ? "👋 (started following you)" : rule.id === "price" ? "Hi! What are your rates for a collab?" : rule.id === "comment" ? "Can you share this routine?" : "Can I book a call with you?"}
              </p>
              <p className={cn("max-w-[85%] self-end rounded-2xl rounded-br-md px-3 py-2 text-white transition-opacity", rule.on ? "bg-ink-900" : "bg-ink-900/40")}>
                {rule.reply(username)}
              </p>
              <span className="self-end text-[10px] text-[#8a8a96]">{rule.on ? "Sent automatically · 4s" : "Automation paused"}</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
