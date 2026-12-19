"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  activeCalls,
  callPhase,
  firstName,
  fmtCallTimes,
  fmtCallWhen,
  fmtDuration,
  fmtIsoDay,
  fmtRespondIn,
  isoOfDate,
  modeLabel,
  rupees,
  TIMEZONES,
  type Call,
  type CallRequest,
} from "@/lib/bookings";
import { acceptRequest, cancelCalls, declineRequest, type BookingsState } from "@/lib/bookings-store";
import { cancelBookedCalls, respondToRequest } from "@/lib/mock-api";
import { useDismiss } from "@/lib/use-dismiss";
import {
  BroadcastIcon,
  CalendarIcon,
  CallIcon,
  ChevronRightIcon,
  ClockIcon,
  SparkleIcon,
  TrendUpIcon,
  VideoIcon,
} from "@/components/ui/icons";
import { Btn, CallerAvatar, Chip, PageHeader, Panel, SectionLabel } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/toast";
import { NextCallCard, useJoinCall } from "@/components/dashboard/calls";
import { CallDrawer } from "./call-drawer";
import { DeclineDialog, type DeclineDetails } from "./decline-dialog";

// All-time totals; bookings is the sum of the three call types, and so is its weekly change.
const STATS = [
  { label: "Total live streams", value: "18", change: "+2" },
  { label: "Total video calls", value: "146", change: "+9" },
  { label: "Total audio calls", value: "231", change: "+14" },
  { label: "Total bookings", value: "395", change: "+25" },
];
const WEEK = 7 * 24 * 60 * 60_000;
const COLLAPSE_MS = 300;

export function BookingsDashboard({ state, now }: { state: BookingsState; now: number }) {
  const toast = useToast();
  const join = useJoinCall();
  const [detailId, setDetailId] = useState<string | null>(null);
  const [declining, setDeclining] = useState<CallRequest | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);

  const timezone = TIMEZONES.find((t) => t.value === state.availability.timezone)?.short ?? "";
  const upcoming = activeCalls(state.calls, now).filter((c) => c.start < now + WEEK);
  const next = upcoming[0];
  const detail = [...state.requests, ...state.calls].find((c) => c.id === detailId) ?? null;

  /** Calls the backend, lets the card collapse, then updates the store. */
  async function respond(req: CallRequest, decision: "accept" | "decline", note?: string) {
    setBusyId(req.id);
    try {
      await respondToRequest(req.id, decision, note);
    } catch {
      setBusyId(null);
      toast("Couldn’t reach the server. Please try again.");
      return;
    }
    setDetailId(null);
    setDeclining(null);
    setLeaving(req.id);
    await new Promise((r) => setTimeout(r, COLLAPSE_MS));
    const undo = decision === "accept" ? acceptRequest(req.id) : declineRequest(req.id);
    setLeaving(null);
    setBusyId(null);
    const name = firstName(req);
    toast(
      decision === "accept"
        ? `Request accepted · ${name} is booked for ${fmtIsoDay(isoOfDate(new Date(req.start)))}`
        : `Request declined · ${name} is refunded ${rupees(req.price)}`,
      { label: "Undo", onClick: undo },
    );
  }

  async function cancelAll() {
    const ids = upcoming.map((c) => c.id);
    try {
      await cancelBookedCalls(ids);
    } catch {
      toast("Couldn’t reach the server. Please try again.");
      return;
    }
    const undo = cancelCalls(ids);
    toast(`${ids.length} upcoming ${ids.length === 1 ? "call" : "calls"} cancelled · Everyone is refunded`, { label: "Undo", onClick: undo });
  }

  return (
    <>
      <div className="lg:-mt-2">
        <PageHeader
          small
          title="Bookings"
          subtitle="Manage 1:1 call requests from fans and brands, and your upcoming calls."
          actions={
            <Link
              href="/bookings/availability"
              className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-hairline bg-white px-[18px] text-sm leading-[normal] font-semibold text-ink-900 transition-colors outline-none hover:border-field-hover hover:bg-surface focus-visible:ring-2 focus-visible:ring-ink-900/60"
            >
              <CalendarIcon className="size-4" />
              Manage availability &amp; Pricing
            </Link>
          }
        />
      </div>

      {/* The design's stat row is 1093px wide, 7px short of the content column. */}
      <ul className="mt-8 grid grid-cols-2 gap-3 leading-[normal] sm:gap-6 xl:max-w-[1093px] xl:grid-cols-4">
        {STATS.map(({ label, value, change }) => (
          <li key={label} className="flex flex-col gap-3 rounded-[7px] border border-[#ededed] px-2.5 pt-2.5 pb-2.5 sm:h-[134px] sm:gap-5 sm:pb-0">
            <div className="flex min-h-16 gap-[5px] rounded-[4px] bg-[#f5f5f5] p-1.5 sm:h-16">
              <span className="flex size-[19px] shrink-0 items-center justify-center rounded-[4px] bg-[#e5deeb]">
                <BroadcastIcon className="size-[15px] text-stat" />
              </span>
              <div className="flex flex-col gap-[3px]">
                <p className="text-[13px] leading-[17px] text-[#757575] sm:text-[15px] sm:leading-[21px]">{label}</p>
                <p className="text-lg leading-5 font-semibold text-black tabular-nums">{value}</p>
              </div>
            </div>
            <p className="flex min-h-[22px] items-center gap-1 text-[13px] leading-[18px] text-[#757575] sm:text-base sm:leading-[22.4px]">
              <span className="flex size-[21px] items-center justify-center">
                <TrendUpIcon className="size-[17px] text-[#339933]" />
              </span>
              <span>
                <span className="text-[#339933]">{change}</span> from last week
              </span>
            </p>
          </li>
        ))}
      </ul>

      <hr className="mt-6 border-[#ededed] xl:max-w-[1093px]" />

      <div className="mt-[31px] grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => toast("Past calls show up here after your first call.")}
              className="inline-flex h-[18px] items-center gap-1 rounded-md text-sm leading-[normal] font-medium text-heading outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ink-900/60"
            >
              Past calls <ChevronRightIcon className="size-3" />
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <SectionLabel count={state.requests.length}>Needs your response</SectionLabel>
            <p className="text-xs leading-[normal] text-[#8a8a96]">Unanswered requests expire after 48h, or 2h before the call</p>
          </div>
          <div className="mt-3">
            {state.requests.length === 0 && (
              <Panel className="animate-fade-in px-6 py-8 text-center text-[15px] text-hint">
                You’re all caught up. New requests will show up here.
              </Panel>
            )}
            {state.requests.map((req) => (
              <Collapse key={req.id} closing={leaving === req.id}>
                <RequestCard
                  req={req}
                  now={now}
                  busy={busyId === req.id}
                  selected={detailId === req.id}
                  onDetails={() => setDetailId(req.id)}
                  onAccept={() => respond(req, "accept")}
                  onDecline={() => setDeclining(req)}
                />
              </Collapse>
            ))}
          </div>

          <div className="mt-3">
            <SectionLabel count={upcoming.length}>Upcoming</SectionLabel>
          </div>
          <Panel className="mt-3 divide-y divide-hairline rounded-[14px]">
            {upcoming.length === 0 && <p className="px-6 py-8 text-center text-[15px] text-hint">No calls booked this week.</p>}
            {upcoming.map((call) => (
              <UpcomingRow key={call.id} call={call} now={now} onJoin={() => join(call)} onDetails={() => setDetailId(call.id)} onCancelAll={cancelAll} />
            ))}
          </Panel>
        </div>

        <aside className="space-y-4 leading-[normal] max-xl:order-first">
          {next && <NextCallCard call={next} now={now} />}
          <Link
            href="/brands"
            className="flex h-[60px] items-center gap-3 rounded-xl border border-hairline px-4 transition-colors outline-none hover:bg-surface/60 focus-visible:ring-2 focus-visible:ring-ink-900/60"
          >
            <SparkleIcon className="size-4 shrink-0 text-ink-900" />
            <span className="max-w-[201px] flex-1 text-[13px] font-medium text-ink-900">Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
            <span className="ml-auto flex shrink-0 items-center gap-1 text-[13px] font-semibold text-ink-900">
              View all <ChevronRightIcon className="size-3" />
            </span>
          </Link>
        </aside>
      </div>

      <CallDrawer
        call={detail}
        now={now}
        timezone={timezone}
        busy={!!detail && busyId === detail.id}
        onClose={() => setDetailId(null)}
        onAccept={(req) => respond(req, "accept")}
        onDecline={(req) => {
          setDetailId(null);
          setDeclining(req);
        }}
      />
      <DeclineDialog
        request={declining}
        busy={!!declining && busyId === declining.id}
        onClose={() => setDeclining(null)}
        onConfirm={(req, d: DeclineDetails) => respond(req, "decline", d.note)}
      />
    </>
  );
}

/** Height-collapses a list item before it is removed, so the list closes the gap smoothly. */
function Collapse({ closing, children }: { closing: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "grid animate-step-in transition-[grid-template-rows,opacity] duration-300 ease-out-soft",
        closing ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="pb-3">{children}</div>
      </div>
    </div>
  );
}

const ModeIcon = ({ mode, className }: { mode: Call["mode"]; className?: string }) =>
  mode === "video" ? <VideoIcon className={className} /> : <CallIcon className={className} />;

function RequestCard({
  req,
  now,
  busy,
  selected,
  onDetails,
  onAccept,
  onDecline,
}: {
  req: CallRequest;
  now: number;
  busy: boolean;
  /** Its details panel is open: outlined, as in the design. */
  selected: boolean;
  onDetails: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <Panel
      className={cn(
        "flex flex-col gap-3.5 rounded-[14px] p-5 leading-[normal] outline-ink-900 transition-shadow duration-200 hover:shadow-[0_6px_20px_-12px_rgb(0_0_0/0.18)]",
        selected && "outline-2 -outline-offset-2",
      )}
    >
      <div className="flex items-start gap-3.5">
        <div className="flex min-w-0 flex-1 gap-2">
          <CallerAvatar caller={req.caller} />
          <div className="min-w-0">
            <p className="flex min-h-[22px] flex-wrap items-center gap-x-2">
              <span className="text-[15px] leading-5 font-semibold text-ink-900">{req.caller.name}</span>
              <span className="flex items-center gap-1.5 px-2.5 text-[11px] max-sm:px-0 font-medium text-heading">
                <ModeIcon mode={req.mode} className="size-3 text-heading" />
                {modeLabel(req.mode)} · {req.minutes} min
              </span>
            </p>
            <p className="mt-1 text-[13px] text-body">
              @{req.caller.handle}
              {req.caller.history && ` · ${req.caller.history}`}
            </p>
            {/* Phones: the deadline sits under the handle, so the header keeps just the name and price. */}
            <Chip tone="warn" className="mt-2 sm:hidden">
              <ClockIcon className="size-[11px]" />
              Respond in {fmtRespondIn(req.respondBy - now)}
            </Chip>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[15px] leading-5 font-semibold text-ink-900 tabular-nums">{rupees(req.price)}</span>
          <Chip tone="warn" className="max-sm:hidden">
            <ClockIcon className="size-[11px]" />
            Respond in {fmtRespondIn(req.respondBy - now)}
          </Chip>
        </div>
      </div>
      <div className="flex flex-col items-start gap-2">
        <p className="flex items-center gap-1.5 text-[13px] font-medium text-heading">
          <CalendarIcon className="size-3.5 text-body" />
          {fmtCallWhen(req)}
        </p>
        {req.competing > 0 && (
          <p className="flex min-h-[22px] items-center gap-1.5 rounded-md bg-surface px-2 py-1 text-[11px] font-medium text-heading">
            <ClockIcon className="size-[11px]" />
            {req.competing} other request{req.competing > 1 ? "s" : ""} for this time · the first one you accept gets the slot
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5 max-sm:flex-col max-sm:items-stretch max-sm:gap-3">
        <button
          type="button"
          onClick={onDetails}
          className="inline-flex items-center gap-1 rounded-md text-[13px] font-medium text-heading outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ink-900/60"
        >
          View details <ChevronRightIcon className="size-3" />
        </button>
        <div className="flex items-center gap-2.5 max-sm:grid max-sm:grid-cols-2">
          <Btn tone="outline" size="row" className="h-[35px] max-sm:h-[44px]" disabled={busy} onClick={onDecline}>
            Decline
          </Btn>
          <Btn size="row" className="h-[33px] max-sm:h-[42px]" loading={busy} onClick={onAccept}>
            Accept
          </Btn>
        </div>
      </div>
    </Panel>
  );
}

function UpcomingRow({
  call,
  now,
  onJoin,
  onDetails,
  onCancelAll,
}: {
  call: Call;
  now: number;
  onJoin: () => void;
  onDetails: () => void;
  onCancelAll: () => void;
}) {
  const phase = callPhase(call, now);
  const date = new Date(call.start);
  const today = date.toDateString() === new Date(now).toDateString();

  return (
    <div className="flex min-h-[86px] flex-wrap items-center gap-4 px-5 py-4 leading-[normal] sm:flex-nowrap">
      <span
        className={cn(
          "flex size-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px]",
          today ? "bg-ink-900 text-white" : "bg-surface text-ink-900",
        )}
      >
        <span className={cn("text-[10px] font-semibold tracking-[0.5px] uppercase", today ? "text-[#c8c7d0]" : "text-[#8a8a96]")}>
          {today ? "Today" : date.toLocaleDateString("en-US", { weekday: "short" })}
        </span>
        <span className="text-lg font-semibold">{date.getDate()}</span>
      </span>
      <div className="flex min-w-0 flex-1 items-start gap-2 max-sm:basis-[calc(100%-72px)]">
        <CallerAvatar caller={call.caller} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink-900">{call.caller.name}</p>
        <p className="mt-1 flex items-center gap-2 text-[13px] text-body max-sm:items-start">
          <ModeIcon mode={call.mode} className="size-[13px] shrink-0 max-sm:mt-0.5" />
          <span className="sm:truncate">
            {fmtCallTimes(call)}
            <span className="max-sm:hidden"> · </span>
            <br className="sm:hidden" />
            {modeLabel(call.mode)} · {call.minutes} min · {rupees(call.price)}
          </span>
        </p>
      </div>
      </div>
      <div className="ml-auto flex items-center gap-4 max-sm:w-full max-sm:justify-end max-sm:pl-[72px]">
        {phase === "live" ? (
          <>
            <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#ffebeb] px-2.5 text-xs font-medium text-[#be2828]">
              <span className="size-1.5 animate-pulse rounded-full bg-[#d94848]" /> Live
            </span>
            <Btn tone="danger" size="row" className="h-[33px]" onClick={onJoin}>
              <VideoIcon className="size-3.5" /> Join now
            </Btn>
          </>
        ) : phase === "joinable" ? (
          <>
            <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#eafaf0] px-2.5 text-xs font-medium text-[#2e9260]">
              <ClockIcon className="size-3" /> Starts in {fmtDuration(call.start - now)}
            </span>
            <Btn size="row" className="h-[33px]" onClick={onJoin}>
              <VideoIcon className="size-3.5" /> Join
            </Btn>
          </>
        ) : today ? (
          <span className="flex h-7 items-center gap-1.5 rounded-full bg-white px-2.5 text-xs font-medium text-heading">
            <ClockIcon className="size-3" /> Starts in {fmtDuration(call.start - now)}
          </span>
        ) : (
          <Btn tone="outline" size="row" className="h-[35px]" onClick={onDetails}>
            Details
          </Btn>
        )}
        <MoreMenu name={call.caller.name} onCancelAll={onCancelAll} />
      </div>
    </div>
  );
}

/** The row's ⋯ menu. "Cancel all upcoming calls" is the design's one universal action here. */
function MoreMenu({ name, onCancelAll }: { name: string; onCancelAll: () => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useDismiss(root, open, () => {
    setOpen(false);
    button.current?.focus();
  });

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-label={`More options for the call with ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex size-[34px] items-center justify-center rounded-lg text-base font-bold text-heading transition-colors outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ink-900/60 aria-expanded:bg-surface"
      >
        <span aria-hidden>⋯</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-30 mt-1.5 w-[200px] origin-top-right animate-menu-in rounded-xl border border-hairline bg-live p-1.5 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.14)]"
        >
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={() => {
              setOpen(false);
              onCancelAll();
            }}
            className="flex h-[35px] w-full items-center justify-center rounded-lg px-2.5 text-[13px] font-medium text-white transition-colors outline-none hover:bg-white/10 focus-visible:bg-white/15"
          >
            Cancel all upcoming calls
          </button>
        </div>
      )}
    </div>
  );
}
