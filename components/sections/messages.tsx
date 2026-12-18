"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ArrowLeftIcon, SparkleIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/dashboard/ui";
import { BrandMark, Tabs } from "./kit";

type Msg = { from: "them" | "me" | "agent"; text: string; at: string };
type Thread = { id: string; name: string; kind: "fan" | "brand"; photo?: string; color?: string; sub: string; unread: number; messages: Msg[] };

const THREADS: Thread[] = [
  {
    id: "priya", name: "Priya Sharma", kind: "fan", photo: "/avatars/priya.png", sub: "Inner Circle member", unread: 2,
    messages: [
      { from: "them", text: "Hi Aanya! I just requested a call for Thursday 🙈", at: "1:12 PM" },
      { from: "them", text: "Is it okay if we also talk about breathing before sleep? I’ve been struggling with that.", at: "1:13 PM" },
    ],
  },
  {
    id: "zomato", name: "Zomato", kind: "brand", color: "#e23744", sub: "Collab · Healthy bowls campaign", unread: 1,
    messages: [
      { from: "them", text: "Hey! We’re launching a healthy bowls range and would love you on board for 1 reel + 3 stories.", at: "Yesterday" },
      { from: "agent", text: "Thanks for reaching out! Aanya’s rate for 1 reel + 3 stories is ₹45,000. Could you share the timeline and usage rights?", at: "Yesterday" },
      { from: "them", text: "Timeline is Oct 20–30, organic usage only. Budget works for us 👍", at: "11:02 AM" },
    ],
  },
  {
    id: "rohan", name: "Rohan Mehta", kind: "fan", photo: "/avatars/rohan.png", sub: "Booked 2 calls", unread: 0,
    messages: [
      { from: "them", text: "That deadlift cue you gave me fixed my lower back pain. Thank you!!", at: "Mon" },
      { from: "me", text: "So happy to hear that Rohan! Keep the bar close and don’t rush it 💪", at: "Mon" },
    ],
  },
  {
    id: "lenskart", name: "Lenskart", kind: "brand", color: "#11a0a6", sub: "Collab · Blue-light glasses", unread: 0,
    messages: [
      { from: "them", text: "Loved your screen-time detox post. Open to a paid partnership in November?", at: "Sat" },
      { from: "agent", text: "Aanya is open to it! Sharing her media kit — she typically does 1 reel + link in bio for ₹38,000.", at: "Sat" },
    ],
  },
  {
    id: "meera", name: "Meera Iyer", kind: "fan", photo: "/avatars/meera.png", sub: "Community member", unread: 0,
    messages: [{ from: "them", text: "Can you share the playlist from today’s live session? 🎶", at: "Fri" }],
  },
  {
    id: "ananya", name: "Ananya Rao", kind: "fan", photo: "/avatars/ananya.png", sub: "Inner Circle member", unread: 0,
    messages: [
      { from: "me", text: "See you on Wednesday at 6!", at: "Thu" },
      { from: "them", text: "Yes! Can’t wait 😊", at: "Thu" },
    ],
  },
];

type Filter = "all" | "fan" | "brand";

export function Messages() {
  const [threads, setThreads] = useState(THREADS);
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);

  const shown = threads.filter((t) => filter === "all" || t.kind === filter);
  // On wide screens a thread is always open; on phones the list shows until one is picked.
  const active = threads.find((t) => t.id === openId) ?? null;
  const desktopActive = active ?? shown[0] ?? null;

  // Block body on purpose: scrollIntoView returns a Promise in newer browsers, which React would take for a cleanup.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [desktopActive?.id, desktopActive?.messages.length]);

  function open(id: string) {
    setOpenId(id);
    setThreads((ts) => ts.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
  }

  function send() {
    const text = draft.trim();
    if (!text || !desktopActive) return;
    setThreads((ts) => ts.map((t) => (t.id === desktopActive.id ? { ...t, messages: [...t.messages, { from: "me", text, at: "Now" }] } : t)));
    setDraft("");
  }

  const unread = threads.reduce((n, t) => n + t.unread, 0);

  return (
    <>
      <PageHeader title="Messages" subtitle={`Chats with your fans and brands, in one inbox.${unread ? ` ${unread} unread.` : ""}`} />

      <div className="mt-6 grid h-[calc(100dvh-210px)] min-h-[520px] grid-cols-1 overflow-hidden rounded-[14px] border border-hairline bg-white leading-[normal] lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className={cn("flex min-h-0 flex-col border-hairline lg:border-r", active && "max-lg:hidden")}>
          <div className="border-b border-hairline p-3">
            <Tabs
              label="Filter conversations"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "fan", label: "Fans" },
                { value: "brand", label: "Brands" },
              ]}
            />
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {shown.map((t) => {
              const last = t.messages.at(-1)!;
              const current = t.id === desktopActive?.id;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => open(t.id)}
                    className={cn("flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface", current && "lg:bg-surface")}
                  >
                    <Avatar t={t} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("truncate text-sm text-ink-900", t.unread ? "font-semibold" : "font-medium")}>{t.name}</span>
                        <span className="ml-auto shrink-0 text-[11px] text-[#8a8a96]">{last.at}</span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <span className={cn("truncate text-[13px]", t.unread ? "text-heading" : "text-body")}>
                          {last.from === "me" ? "You: " : last.from === "agent" ? "AI agent: " : ""}
                          {last.text}
                        </span>
                        {t.unread > 0 && <span className="ml-auto flex size-5 shrink-0 items-center justify-center rounded-full bg-ink-900 text-[11px] font-semibold text-white">{t.unread}</span>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {desktopActive && (
          <div className={cn("flex min-h-0 flex-col", !active && "max-lg:hidden")}>
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3">
              <button type="button" aria-label="Back to conversations" onClick={() => setOpenId(null)} className="-ml-1 rounded-md p-1 text-body hover:bg-surface lg:hidden">
                <ArrowLeftIcon className="size-4" />
              </button>
              <Avatar t={desktopActive} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink-900">{desktopActive.name}</p>
                <p className="truncate text-xs text-body">{desktopActive.sub}</p>
              </div>
              {desktopActive.kind === "brand" && (
                <span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full bg-[#f1ecff] px-2.5 py-1 text-[11px] font-semibold text-stat">
                  <SparkleIcon className="size-3" /> AI agent is handling this
                </span>
              )}
            </div>

            <div key={desktopActive.id} className="min-h-0 flex-1 animate-fade-in space-y-3 overflow-y-auto bg-[#fafaf8] p-4">
              {desktopActive.messages.map((m, i) => (
                <div key={i} className={cn("flex flex-col", m.from === "them" ? "items-start" : "items-end")}>
                  {m.from === "agent" && <span className="mb-1 flex items-center gap-1 text-[11px] font-medium text-stat"><SparkleIcon className="size-3" /> Sent by your AI agent</span>}
                  <p
                    className={cn(
                      "max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-5",
                      m.from === "them" ? "rounded-bl-md border border-hairline bg-white text-ink-900" : m.from === "agent" ? "rounded-br-md bg-[#f1ecff] text-ink-900" : "rounded-br-md bg-ink-900 text-white",
                    )}
                  >
                    {m.text}
                  </p>
                  <span className="mt-1 text-[11px] text-[#8a8a96]">{m.at}</span>
                </div>
              ))}
              <div ref={end} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-2 border-t border-hairline p-3"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${desktopActive.name.split(" ")[0]}…`}
                aria-label="Message"
                className="h-10 min-w-0 flex-1 rounded-[10px] border border-hairline px-3.5 text-sm text-ink-900 outline-none placeholder:text-[#a09fa8] focus:border-ink-900"
              />
              <button type="submit" disabled={!draft.trim()} className="h-10 rounded-[10px] bg-ink-900 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-ink-800 disabled:bg-[#eceae7] disabled:text-[#a09fa8]">
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}

function Avatar({ t }: { t: Thread }) {
  return t.photo ? (
    <Image src={t.photo} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" />
  ) : (
    <BrandMark name={t.name} color={t.color ?? "#18171d"} />
  );
}
