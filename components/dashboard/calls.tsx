"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  callPhase,
  firstName,
  fmtClock,
  fmtDuration,
  JOIN_WINDOW,
  MINUTE,
  modeLabel,
  type Call,
} from "@/lib/bookings";
import { VideoIcon } from "@/components/ui/icons";
import { Btn } from "./ui";
import { useToast } from "./toast";

/** shortcut: the call lobby isn't designed, so joining only confirms with a toast. */
export function useJoinCall() {
  const toast = useToast();
  return (call: Call) => toast(`Connecting you to ${firstName(call)}…`);
}

/** The dark "Next call" card on Bookings. */
export function NextCallCard({ call, now }: { call: Call; now: number }) {
  const join = useJoinCall();
  const phase = callPhase(call, now);
  const live = phase === "live";
  const today = new Date(call.start).toDateString() === new Date(now).toDateString();

  return (
    <section aria-label="Next call" className="flex flex-col gap-3.5 rounded-[14px] bg-night p-5 leading-[normal] text-white">
      <div className="flex h-[22px] items-center justify-between">
        <span className="rounded-full bg-[#2e2d34] px-2.5 py-1 text-[11px] font-medium text-[#c8c7d0]">{live ? "Live now" : "Next call"}</span>
        <span className="text-xs font-medium text-[#c8c7d0]">
          {live ? `Started ${fmtDuration(now - call.start)} ago` : `in ${fmtDuration(call.start - now)}`}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#2e2d34] text-[15px] font-semibold">
          {call.caller.name.charAt(0)}
        </span>
        <div className="flex flex-col gap-[3px]">
          <p className="text-[15px] font-semibold">{call.caller.name}</p>
          <p className="text-xs text-[#c8c7d0]">
            {today ? "Today" : new Date(call.start).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} ·{" "}
            {fmtClock(call.start)} · {modeLabel(call.mode)} · {call.minutes} min
          </p>
        </div>
      </div>
      <Btn
        tone={live ? "live" : "inverse"}
        size="row"
        disabled={phase === "later"}
        onClick={() => join(call)}
        className="h-[33px] w-full"
      >
        {phase === "later" ? `Opens at ${fmtClock(call.start - JOIN_WINDOW)}` : live ? "Join now" : "Join call"}
      </Btn>
      <p className="text-[11px] text-[#8a8a96]">
        {live
          ? `${firstName(call)} is waiting for you.`
          : phase === "joinable"
            ? `Check your camera and mic in the lobby before ${firstName(call)} joins.`
            : "You can join 10 minutes before the call."}
      </p>
    </section>
  );
}

// Dismissals survive navigation between dashboard pages, not a reload.
const dismissed = new Set<string>();
let snoozedUntil = 0;

/** Top-right heads-up when the next call is about to start or has started. */
export function CallNotification({ call, now }: { call: Call | undefined; now: number }) {
  const join = useJoinCall();
  const [, rerender] = useState(0);
  if (!call) return null;
  const phase = callPhase(call, now);
  const key = `${call.id}:${phase}`;
  if ((phase !== "joinable" && phase !== "live") || dismissed.has(key) || (phase === "joinable" && now < snoozedUntil)) return null;

  const live = phase === "live";
  const dismiss = () => {
    dismissed.add(key);
    rerender((n) => n + 1);
  };

  return (
    <div
      key={key}
      role="status"
      className="fixed top-6 right-6 z-40 flex w-[calc(100vw-3rem)] max-w-[360px] max-lg:top-[68px] max-sm:right-4 max-sm:w-[calc(100vw-2rem)] animate-notify-in flex-col gap-3 rounded-2xl border border-hairline bg-white p-4 font-auth leading-[normal] shadow-[0_12px_32px_rgb(0_0_0/0.18)]"
    >
      <div className="flex gap-3">
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-[15px] font-semibold text-heading">
          {call.caller.name.charAt(0)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <p className={cn("flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.4px] uppercase", live ? "text-[#be2828]" : "text-body")}>
            {live && <span className="size-2 animate-pulse rounded-full bg-[#d94848]" />}
            {live ? "Live now" : `Starts in ${fmtDuration(call.start - now)}`}
          </p>
          <p className="text-[15px] leading-5 font-semibold text-ink-900">
            {live ? `${firstName(call)} is waiting — your call has started` : `Your call with ${firstName(call)} is coming up`}
          </p>
          <p className="text-xs text-body">
            {call.caller.name} · {modeLabel(call.mode)} · {call.minutes} min
          </p>
        </div>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={dismiss}
          className="-mt-0.5 -mr-1 self-start rounded-md px-1 text-[13px] font-medium text-[#8a8a96] transition-colors hover:bg-surface hover:text-ink-900"
        >
          <span aria-hidden>✕</span>
        </button>
      </div>
      <div className="grid grid-cols-2 items-start gap-2">
        <Btn
          tone="outline"
          size="row"
          className="h-[35px]"
          onClick={() => {
            if (live) dismiss();
            else {
              snoozedUntil = now + 5 * MINUTE;
              rerender((n) => n + 1);
            }
          }}
        >
          {live ? "Dismiss" : "Remind me in 5 min"}
        </Btn>
        <Btn tone={live ? "danger" : "solid"} size="row" className="h-[33px]" onClick={() => join(call)}>
          <VideoIcon className="size-3.5" />
          {live ? "Join now" : "Open lobby"}
        </Btn>
      </div>
    </div>
  );
}
