"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import {
  copyHours,
  DAY_MINUTES,
  DAYS,
  fmtRange,
  fmtSlots,
  fmtTime,
  isStartInUse,
  isValidNewSlot,
  sameHours,
  sortSlots,
  STEP,
  suggestSlot,
  type DayKey,
  type Slot,
  type Week,
} from "@/lib/bookings";
import { useDismiss } from "@/lib/use-dismiss";
import { Checkbox } from "@/components/ui/checkbox";
import { Listbox } from "@/components/ui/listbox";
import { CheckIcon, CloseIcon, ShieldIcon } from "@/components/ui/icons";
import { Btn, Panel } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/toast";

const LABEL = Object.fromEntries(DAYS) as Record<DayKey, string>;
const STARTS = Array.from({ length: DAY_MINUTES / STEP }, (_, i) => i * STEP);
const ENDS = STARTS.map((t) => t + STEP);

type Editing = { day: DayKey } & Slot;

export function WeeklyHours({ week, onChange }: { week: Week; onChange: (week: Week) => void }) {
  const toast = useToast();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [copyFrom, setCopyFrom] = useState<DayKey | null>(null);

  const setDay = (day: DayKey, hours: Week[DayKey]) => onChange({ ...week, [day]: hours });

  function toggle(day: DayKey, on: boolean) {
    const slots = on && week[day].slots.length === 0 ? [suggestSlot([])!] : week[day].slots;
    setDay(day, { on, slots });
    if (!on && editing?.day === day) setEditing(null);
  }

  function addSlot() {
    if (!editing) return;
    const { day, start, end } = editing;
    if (!isValidNewSlot(week[day].slots, { start, end })) return;
    setDay(day, { on: true, slots: sortSlots([...week[day].slots, { start, end }]) });
    setEditing(null);
  }

  function removeSlot(day: DayKey, slot: Slot) {
    const slots = week[day].slots.filter((s) => s !== slot);
    setDay(day, { on: slots.length > 0, slots });
  }

  return (
    <Panel className="rounded-[14px] p-6 leading-[normal] max-sm:p-4">
      <h2 className="text-base/[21px] font-semibold text-ink-900">Weekly hours</h2>
      <p className="mt-1 text-[13px] leading-[18px] text-body">
        Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours
        while it’s on.
      </p>

      <ul className="mt-[18px]">
        {DAYS.map(([day, label]) => {
          const hours = week[day];
          const isEditing = editing?.day === day;
          return (
            <li key={day} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-hairline py-3 last:border-0 max-sm:py-3.5 sm:flex-nowrap">
              <label className="flex w-[136px] shrink-0 cursor-pointer items-center gap-4">
                <Checkbox checked={hours.on} onChange={(e) => toggle(day, e.target.checked)} />
                <span className={cn("text-sm/[18px] transition-colors", hours.on ? "font-semibold text-ink-900" : "font-medium text-[#8a8a96]")}>
                  {label}
                </span>
              </label>

              <div className="order-last flex min-w-0 basis-full flex-wrap items-center gap-2 pl-9 max-sm:flex-col max-sm:items-stretch sm:order-none sm:basis-auto sm:flex-1 sm:pl-0">
                {!hours.on && <span className="text-[13px] text-[#8a8a96]">Unavailable</span>}
                {hours.on &&
                  hours.slots.map((slot) => (
                    <span
                      key={`${slot.start}-${slot.end}`}
                      className="group relative flex h-[33px] animate-fade-in items-center rounded-lg border border-[#d8d5cf] px-3 text-[13px] font-medium whitespace-nowrap text-ink-900 max-sm:h-11 max-sm:justify-between max-sm:rounded-[10px] max-sm:pr-1 max-sm:pl-3.5 max-sm:text-sm"
                    >
                      {fmtRange(slot.start, slot.end)}
                      <button
                        type="button"
                        aria-label={`Remove ${fmtRange(slot.start, slot.end)} on ${label}`}
                        onClick={() => removeSlot(day, slot)}
                        className="absolute -top-2 -right-2 flex size-[18px] scale-75 items-center justify-center rounded-full bg-ink-900 text-white opacity-0 transition-[opacity,transform] duration-150 outline-none group-hover:scale-100 group-hover:opacity-100 focus-visible:scale-100 focus-visible:opacity-100 max-sm:static max-sm:size-9 max-sm:scale-100 max-sm:rounded-lg max-sm:bg-transparent max-sm:text-body max-sm:opacity-100 max-sm:active:bg-surface"
                      >
                        <CloseIcon className="size-2.5 max-sm:size-3.5" strokeWidth={3} />
                      </button>
                    </span>
                  ))}
                {hours.on && !isEditing && (
                  <button
                    type="button"
                    aria-label={`Add hours on ${label}`}
                    disabled={!suggestSlot(hours.slots)}
                    onClick={() => {
                      setCopyFrom(null);
                      setEditing({ day, ...suggestSlot(hours.slots)! });
                    }}
                    className="flex size-[30px] items-center justify-center rounded-lg border border-hairline text-base font-medium text-heading transition-colors outline-none hover:border-field-hover hover:bg-surface focus-visible:ring-2 focus-visible:ring-ink-900/60 disabled:opacity-40 max-sm:h-11 max-sm:w-full max-sm:gap-1.5 max-sm:rounded-[10px] max-sm:border-dashed max-sm:border-[#d8d5cf] max-sm:text-sm max-sm:font-semibold"
                  >
                    <span aria-hidden>+</span>
                    <span aria-hidden className="sm:hidden">
                      Add hours
                    </span>
                  </button>
                )}
                {isEditing && (
                  <SlotEditor
                    day={label}
                    slots={hours.slots}
                    value={editing}
                    onChange={(slot) => setEditing({ day, ...slot })}
                    onConfirm={addSlot}
                    onCancel={() => setEditing(null)}
                  />
                )}
              </div>

              <CopyMenu
                day={day}
                week={week}
                open={copyFrom === day}
                onOpen={() => {
                  setEditing(null);
                  setCopyFrom(copyFrom === day ? null : day);
                }}
                onClose={() => setCopyFrom(null)}
                onCopy={(targets) => {
                  onChange(copyHours(week, day, targets));
                  setCopyFrom(null);
                  toast(`Copied ${label}’s hours to ${targets.length === 1 ? LABEL[targets[0]] : `${targets.length} days`}`);
                }}
              />
            </li>
          );
        })}
      </ul>

      <p className="mt-[18px] flex gap-2.5 rounded-[10px] bg-surface px-3.5 py-3 text-xs leading-[18px] text-heading">
        <ShieldIcon className="size-3.5 shrink-0 text-heading" />
        Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and
        unanswered requests expire after 48h or 2h before the call.
      </p>
    </Panel>
  );
}

const timeTrigger =
  "h-[33px] gap-1.5 rounded-lg border border-hairline bg-white px-2.5 text-[13px] leading-[normal] font-medium text-ink-900 hover:border-field-hover aria-expanded:border-ink-900 aria-expanded:shadow-[0_0_0_0.5px_var(--color-ink-900)] [&>.caret]:size-[11px] max-sm:h-10 max-sm:w-full max-sm:justify-between max-sm:rounded-[10px] max-sm:px-3 max-sm:text-sm";

function SlotEditor({
  day,
  slots,
  value,
  onChange,
  onConfirm,
  onCancel,
}: {
  day: string;
  slots: Slot[];
  value: Slot;
  onChange: (slot: Slot) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const valid = isValidNewSlot(slots, value);
  const footer = "Times already in your hours are greyed out.";

  return (
    <div role="group" aria-label={`New hours on ${day}`} className="relative z-20 flex basis-full animate-menu-in items-center gap-2 max-sm:w-full sm:basis-auto">
      <div className="flex flex-wrap items-center gap-1.5 rounded-[10px] bg-surface px-1.5 py-1 max-sm:grid max-sm:w-full max-sm:grid-cols-2 max-sm:gap-2 max-sm:rounded-xl max-sm:p-2.5">
        <Listbox
          label="Start time"
          value={value.start}
          triggerClassName={timeTrigger}
          menuClassName="mt-[45px] w-[190px]"
          footer={footer}
          options={STARTS.map((t) => {
            const used = isStartInUse(slots, t);
            return { value: t, label: fmtTime(t), disabled: used, hint: used ? "In use" : undefined };
          })}
          onChange={(start) => {
            // Keep the window length when the end would fall out of range.
            const end = value.end > start ? value.end : Math.min(start + 60, DAY_MINUTES);
            onChange({ start, end });
          }}
        />
        <span aria-hidden className="px-px text-[13px] text-body max-sm:hidden">
          –
        </span>
        <Listbox
          label="End time"
          value={value.end}
          triggerClassName={timeTrigger}
          menuClassName="mt-[45px] w-[190px] max-sm:right-0 max-sm:left-auto"
          footer={footer}
          options={ENDS.filter((t) => t > value.start).map((t) => {
            const used = !isValidNewSlot(slots, { start: value.start, end: t });
            return { value: t, label: fmtTime(t), disabled: used, hint: used ? "In use" : undefined };
          })}
          onChange={(end) => onChange({ ...value, end })}
        />
        <button
          type="button"
          aria-label="Add these hours"
          disabled={!valid}
          onClick={onConfirm}
          className="flex size-7 items-center justify-center gap-1.5 rounded-lg bg-ink-900 text-white transition-colors outline-none hover:bg-ink-800 focus-visible:ring-2 focus-visible:ring-ink-900/60 focus-visible:ring-offset-2 disabled:bg-disabled disabled:text-disabled-ink max-sm:order-last max-sm:h-10 max-sm:w-full max-sm:rounded-[10px] max-sm:text-sm max-sm:font-semibold"
        >
          <CheckIcon className="size-3.5" />
          <span className="sm:hidden">Add</span>
        </button>
        <button
          type="button"
          aria-label="Cancel"
          onClick={onCancel}
          className="flex size-7 items-center justify-center rounded-lg border border-hairline text-[11px] font-medium text-body transition-colors outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-ink-900/60 max-sm:h-10 max-sm:w-full max-sm:rounded-[10px] max-sm:bg-white max-sm:text-sm max-sm:font-semibold max-sm:text-heading"
        >
          <span aria-hidden className="max-sm:hidden">
            ✕
          </span>
          <span className="sm:hidden">Cancel</span>
        </button>
      </div>
    </div>
  );
}

const SHORT = (d: DayKey) => LABEL[d].slice(0, 3);
const joinAnd = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

function CopyMenu({
  day,
  week,
  open,
  onOpen,
  onClose,
  onCopy,
}: {
  day: DayKey;
  week: Week;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onCopy: (targets: DayKey[]) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const source = week[day];
  const others = DAYS.map(([d]) => d).filter((d) => d !== day);
  const same = others.filter((d) => sameHours(week[d], source));

  useDismiss(root, open, () => {
    onClose();
    button.current?.focus();
  });

  return (
    <div ref={root} className="relative ml-auto shrink-0 sm:ml-0">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        disabled={!source.on || source.slots.length === 0}
        onClick={onOpen}
        className={cn(
          "block w-[30px] rounded-md text-right text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ink-900/60 disabled:cursor-not-allowed max-sm:h-8 max-sm:w-auto max-sm:rounded-lg max-sm:border max-sm:border-hairline max-sm:px-3 max-sm:text-center max-sm:text-[13px] max-sm:text-heading max-sm:disabled:opacity-40",
          open ? "font-semibold text-ink-900" : "text-[#8a8a96] hover:text-ink-900 disabled:hover:text-[#8a8a96]",
        )}
      >
        Copy
        <span className="sr-only"> {LABEL[day]}’s hours</span>
      </button>

      {open && (
        <>
          {/* Phones: the panel is a bottom sheet over a dimmed page; tapping the dim closes it. */}
          <div aria-hidden className="fixed inset-0 z-40 animate-fade-in bg-black/30 sm:hidden" onClick={onClose} />
          <CopyPanel day={day} week={week} others={others} same={same} onClose={onClose} onCopy={onCopy} />
        </>
      )}
    </div>
  );
}

const WEEKDAYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri"];

/** As in the design: working weekdays whose hours differ, else working weekend days. */
function defaultTargets(others: DayKey[], same: DayKey[], week: Week) {
  const open = others.filter((d) => week[d].on && !same.includes(d));
  const weekdays = open.filter((d) => WEEKDAYS.includes(d));
  return weekdays.length ? weekdays : open;
}

/** Mounted fresh on every open, so the ticks start from "every working day whose hours differ". */
function CopyPanel({
  day,
  week,
  others,
  same,
  onClose,
  onCopy,
}: {
  day: DayKey;
  week: Week;
  others: DayKey[];
  same: DayKey[];
  onClose: () => void;
  onCopy: (targets: DayKey[]) => void;
}) {
  const [picked, setPicked] = useState(() => defaultTargets(others, same, week));
  const toggle = (d: DayKey, on: boolean) => setPicked((p) => (on ? [...p, d] : p.filter((x) => x !== d)));
  const label = picked.length === 0 ? "Copy" : picked.length === 1 ? `Copy to ${LABEL[picked[0]]}` : `Copy to ${picked.length} days`;

  return (
    <div
      role="dialog"
      aria-label={`Copy ${LABEL[day]}’s hours`}
      className="absolute top-full right-0 z-30 mt-12 flex w-[280px] max-w-[calc(100vw-56px)] origin-top-right animate-menu-in flex-col gap-2.5 rounded-xl border border-hairline bg-white p-4 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.16)] max-sm:fixed max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:z-50 max-sm:mt-0 max-sm:max-h-[85dvh] max-sm:w-auto max-sm:max-w-none max-sm:animate-sheet-in max-sm:overflow-y-auto max-sm:rounded-b-none max-sm:rounded-t-[20px] max-sm:border-x-0 max-sm:border-b-0 max-sm:px-5 max-sm:pt-2 max-sm:pb-[max(20px,env(safe-area-inset-bottom))]"
    >
      <span aria-hidden className="mx-auto mb-1.5 h-1 w-9 rounded-full bg-hairline sm:hidden" />
      <p className="text-sm/[18px] font-semibold text-ink-900 max-sm:text-base">Copy {LABEL[day]}’s hours to</p>
      <p className="text-xs text-body">{fmtSlots(week[day].slots)}</p>
      {same.length > 0 && (
        <p className="rounded-lg bg-surface px-2.5 py-2 text-xs leading-4 text-heading">
          {joinAnd(same.map(SHORT))} already {same.length === 1 ? "has" : "have"} these hours — nothing to copy there.
        </p>
      )}
      <ul className="flex flex-col gap-2.5 max-sm:gap-0">
        {others.map((d, i) => {
          const isSame = same.includes(d);
          return (
            <li key={d}>
              <label className={cn("flex h-[26px] items-center gap-2.5 max-sm:h-11", isSame ? "cursor-not-allowed" : "cursor-pointer")}>
                <Checkbox
                  small
                  autoFocus={i === others.findIndex((x) => !same.includes(x))}
                  checked={isSame || picked.includes(d)}
                  disabled={isSame}
                  onChange={(e) => toggle(d, e.target.checked)}
                />
                <span className={cn("flex-1 text-[13px] font-medium max-sm:text-sm", isSame ? "text-[#8a8a96]" : "text-heading")}>{LABEL[d]}</span>
                {isSame ? (
                  <span className="text-[11px] font-medium text-[#8a8a96]">Same hours</span>
                ) : (
                  !week[d].on && <span className="text-[11px] font-medium text-[#8a8a96]">Turns it on</span>
                )}
              </label>
            </li>
          );
        })}
      </ul>
      <p className="text-[11px] text-[#8a8a96]">Replaces the hours on the days you pick.</p>
      <div className="flex items-start justify-end gap-2 max-sm:mt-1 max-sm:grid max-sm:grid-cols-2">
        <Btn tone="outline" size="row" className="h-[35px] max-sm:h-[46px]" onClick={onClose}>
          Cancel
        </Btn>
        <Btn size="row" className="h-[33px] max-sm:h-11" disabled={picked.length === 0} onClick={() => onCopy(picked)}>
          {label}
        </Btn>
      </div>
    </div>
  );
}
