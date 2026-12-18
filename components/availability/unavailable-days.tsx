"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  callsInRange,
  daysInRange,
  fmtClock,
  fmtIsoDay,
  fmtMonthTitle,
  fmtRangeBadge,
  fmtRangeShort,
  inRange,
  isoDays,
  isoOfDate,
  modeLabel,
  monthGrid,
  type Call,
  type DateRange,
} from "@/lib/bookings";
import { Modal } from "@/components/ui/modal";
import { AlertIcon, CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/ui/icons";
import { Btn, Panel } from "@/components/dashboard/ui";

type Props = { ranges: DateRange[]; calls: Call[]; today: string; onChange: (ranges: DateRange[]) => void };

export function UnavailableDays({ ranges, calls, today, onChange }: Props) {
  const [adding, setAdding] = useState(false);

  return (
    <Panel className="rounded-[14px] p-5 leading-[normal]">
      <h2 className="text-[15px] leading-5 font-semibold text-ink-900">Unavailable days</h2>
      <p className="mt-3 text-xs text-body">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>

      {ranges.length > 0 && (
        <ul className="mt-3 space-y-2">
          {ranges.map((r) => {
            const badge = fmtRangeBadge(r);
            return (
              <li key={r.id} className="flex h-[55px] animate-step-in items-center gap-3 rounded-[10px] bg-surface px-3">
                <span className="w-11 shrink-0 text-center">
                  <span className="block text-[10px] font-semibold text-[#8a8a96]">{badge.month}</span>
                  <span className="block text-[15px] font-semibold whitespace-nowrap text-ink-900">{badge.days}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-ink-900">{r.note || "Unavailable"}</span>
                  <span className="mt-0.5 block text-xs text-body">Unavailable all day</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${fmtRangeShort(r)}`}
                  onClick={() => onChange(ranges.filter((x) => x.id !== r.id))}
                  className="-mr-1 rounded-md p-1 text-[#8a8a96] transition-colors hover:bg-white hover:text-ink-900"
                >
                  <CloseIcon className="size-3" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Btn tone="outline" size="row" onClick={() => setAdding(true)} className="mt-3 h-[35px] w-full">
        Add unavailable days
      </Btn>

      <Modal open={adding} onClose={() => setAdding(false)} labelledBy="unavailable-title" className="dim high" dismissOnBackdrop>
        <AddDaysForm
          ranges={ranges}
          calls={calls}
          today={today}
          onCancel={() => setAdding(false)}
          onAdd={(range) => {
            onChange([...ranges, range].sort((a, b) => a.from.localeCompare(b.from)));
            setAdding(false);
          }}
        />
      </Modal>
    </Panel>
  );
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function AddDaysForm({
  ranges,
  calls,
  today,
  onCancel,
  onAdd,
}: Omit<Props, "onChange"> & { onCancel: () => void; onAdd: (range: DateRange) => void }) {
  const [y0, m0] = today.split("-").map(Number);
  const [month, setMonth] = useState({ y: y0, m: m0 - 1 });
  const [sel, setSel] = useState<{ from: string; to?: string } | null>(null);
  const [note, setNote] = useState("");

  const taken = (iso: string) => ranges.some((r) => inRange(r, iso));
  const blocked = (iso: string) => iso < today || taken(iso);
  const range = sel && { from: sel.from, to: sel.to ?? sel.from };
  const conflicts = range ? callsInRange(calls, range) : [];
  const grid = monthGrid(month.y, month.m);
  const monthPrefix = `${month.y}-${String(month.m + 1).padStart(2, "0")}`;
  const shownRanges = ranges.filter((r) => r.from.startsWith(monthPrefix) || r.to.startsWith(monthPrefix));
  const atFirstMonth = month.y === y0 && month.m === m0 - 1;

  function pick(iso: string) {
    if (!sel || sel.to) return setSel({ from: iso });
    const [from, to] = iso < sel.from ? [iso, sel.from] : [sel.from, iso];
    // A range may not swallow days that are already blocked: start over from the clicked day instead.
    setSel(isoDays(from, to).some(blocked) ? { from: iso } : { from, to });
  }

  const shift = (delta: number) =>
    setMonth(({ y, m }) => {
      const next = m + delta;
      return { y: y + Math.floor(next / 12), m: ((next % 12) + 12) % 12 };
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (range) onAdd({ id: `r-${Date.now()}`, ...range, note: note.trim() });
      }}
      className="flex max-h-[calc(100dvh-2rem)] w-[560px] max-w-full flex-col gap-[18px] overflow-y-auto rounded-[18px] bg-white p-7 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.2)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="unavailable-title" className="text-xl/[26px] font-semibold text-ink-900">
            Add unavailable days
          </h2>
          <p className="mt-1 text-[13px] text-body">Pick the days you’re not available. No one can book you on these days.</p>
        </div>
        <button type="button" aria-label="Close" onClick={onCancel} className="-mt-1 -mr-1.5 rounded-lg px-1.5 py-1 text-[15px] text-body transition-colors hover:bg-surface hover:text-ink-900">
          <span aria-hidden>✕</span>
        </button>
      </div>

      <div className="flex flex-col gap-1.5 rounded-xl border border-hairline p-4">
        <div className="flex h-[18px] items-center justify-between">
          <button
            type="button"
            aria-label="Previous month"
            disabled={atFirstMonth}
            onClick={() => shift(-1)}
            className="-m-1.5 rounded-md p-1.5 text-body transition-colors hover:bg-surface disabled:opacity-30"
          >
            <ChevronLeftIcon className="size-3.5" />
          </button>
          <p aria-live="polite" className="text-sm font-semibold text-ink-900">
            {fmtMonthTitle(month.y, month.m)}
          </p>
          <button type="button" aria-label="Next month" onClick={() => shift(1)} className="-m-1.5 rounded-md p-1.5 text-body transition-colors hover:bg-surface">
            <ChevronRightIcon className="size-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-[#8a8a96]">
          {WEEKDAYS.map((d) => (
            <span key={d} className="leading-6">
              {d}
            </span>
          ))}
        </div>
        <div key={monthPrefix} className="grid animate-fade-in grid-cols-7 gap-y-1.5">
          {grid.map((iso, i) => {
            if (!iso) return <span key={`pad-${i}`} />;
            const disabled = blocked(iso);
            const isStart = !!range && iso === range.from;
            const isLast = !!range && iso === range.to;
            const isEnd = isStart || isLast;
            const isMid = !!range && iso > range.from && iso < range.to;
            return (
              <button
                key={iso}
                type="button"
                disabled={disabled}
                aria-pressed={isEnd || isMid}
                aria-label={fmtIsoDay(iso)}
                onClick={() => pick(iso)}
                className={cn(
                  "h-9 text-[13px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ink-900/60",
                  isEnd && "bg-ink-900 font-semibold text-white",
                  // A range reads as one bar: only its outer corners are rounded.
                  isStart && "rounded-l-lg",
                  isLast && "rounded-r-lg",
                  isMid && "bg-hairline font-semibold text-ink-900",
                  !isEnd && !isMid && "rounded-lg enabled:hover:bg-surface",
                  !isEnd && !isMid && (disabled ? cn("cursor-not-allowed", taken(iso) ? "text-[#8a8a96]" : "text-[#bebdc4]") : "text-ink-900"),
                )}
              >
                {Number(iso.slice(-2))}
              </button>
            );
          })}
        </div>
        {shownRanges.map((r) => (
          <p key={r.id} className="text-[11px] text-[#8a8a96]">
            {fmtRangeShort(r)} is already unavailable{r.note && ` (${r.note})`}
          </p>
        ))}
      </div>

      <p className="flex min-h-[37px] items-center gap-2 rounded-[10px] bg-surface px-3 py-2.5 text-[13px] font-semibold text-ink-900">
        <CalendarIcon className="size-3.5 shrink-0 text-body" />
        {range ? (
          <span>
            {range.from === range.to ? fmtIsoDay(range.from) : `${fmtIsoDay(range.from)} – ${fmtIsoDay(range.to)}`} ·{" "}
            {daysInRange(range.from, range.to)} {daysInRange(range.from, range.to) === 1 ? "day" : "days"} unavailable
          </span>
        ) : (
          <span className="font-normal text-hint">Pick a day, or a first and last day</span>
        )}
      </p>

      <div>
        <label htmlFor="unavailable-note" className="block text-xs font-semibold text-heading">
          Note for yourself (optional)
        </label>
        <input
        id="unavailable-note"
        value={note}
        maxLength={60}
        onChange={(e) => setNote(e.target.value)}
        placeholder="e.g. Goa shoot"
        className="mt-1.5 h-10 w-full rounded-[10px] border border-hairline px-3 text-sm text-ink-900 transition-[border-color,box-shadow] outline-none placeholder:text-field-placeholder focus:border-ink-900 focus:ring-4 focus:ring-ink-900/5"
        />
      </div>

      {conflicts.length > 0 && (
        <div role="status" className="flex animate-message-in flex-col gap-2.5 rounded-xl bg-[#fff4e5] px-4 py-3.5">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-[#b06810]">
            <AlertIcon className="size-3.5" />
            {conflicts.length} booked {conflicts.length === 1 ? "call falls" : "calls fall"} on these days
          </p>
          <ul className="flex flex-col gap-2.5">
            {conflicts.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-2">
                <span className="text-[13px] font-semibold text-ink-900">{c.caller.name}</span>
                <span className="text-xs text-body">
                  {fmtIsoDay(isoOfDate(new Date(c.start)))} · {fmtClock(c.start)} · {modeLabel(c.mode)}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[13px] leading-[19px] text-[#b06810]">
            These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.
          </p>
        </div>
      )}

      <div className="flex items-start justify-end gap-2.5">
        <Btn tone="outline" size="head" className="h-[42px]" onClick={onCancel}>
          Cancel
        </Btn>
        <Btn type="submit" size="head" className="h-10" disabled={!range}>
          Add unavailable days
        </Btn>
      </div>
    </form>
  );
}
