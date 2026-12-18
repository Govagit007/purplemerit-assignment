"use client";

import { RECOMMENDED_RULES, type Rules } from "@/lib/bookings";
import { Listbox, type Option } from "@/components/ui/listbox";
import { Panel } from "@/components/dashboard/ui";

const opts = (values: number[], label: (n: number) => string): Option<number>[] => values.map((v) => ({ value: v, label: label(v) }));

const FIELDS: { key: keyof Rules; label: string; options: Option<number>[] }[] = [
  { key: "breakMin", label: "Break between calls", options: opts([0, 5, 10, 15, 30], (n) => (n ? `${n} min` : "No break")) },
  { key: "noticeHours", label: "Notice before a booking", options: opts([2, 12, 24, 48], (n) => `${n} hours`) },
  { key: "aheadDays", label: "Book up to", options: opts([7, 14, 30, 60], (n) => `${n} days ahead`) },
];

const pill =
  "h-[31px] gap-1.5 rounded-lg bg-surface px-2.5 text-[13px] leading-[normal] font-medium text-ink-900 hover:bg-hairline aria-expanded:bg-hairline [&>.caret]:size-[11px]";

const card = "rounded-[14px] p-5 leading-[normal]";
const title = "text-[15px] leading-5 font-semibold text-ink-900";

export function BookingRules({ rules, onChange }: { rules: Rules; onChange: (rules: Rules) => void }) {
  return (
    <Panel className={card}>
      <h2 className={title}>Booking rules</h2>
      <p className="mt-3.5 text-xs text-body">Recommended settings — most creators keep these.</p>
      <dl className="mt-3.5 space-y-3.5">
        {FIELDS.map((f) => (
          <div key={f.key} className="flex items-center justify-between gap-3">
            <dt className="text-[13px] font-medium text-heading">{f.label}</dt>
            <dd>
              <Listbox
                label={f.label}
                align="end"
                value={rules[f.key]}
                options={f.options}
                triggerClassName={pill}
                onChange={(v) => onChange({ ...rules, [f.key]: v })}
              />
            </dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={() => onChange({ ...RECOMMENDED_RULES })}
        className="mt-3.5 block rounded-md text-xs font-semibold text-heading outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ink-900/60"
      >
        Reset to recommended
      </button>
    </Panel>
  );
}

export function BarterCard() {
  return (
    <Panel className={card}>
      <h2 className={title}>Barter collaborations</h2>
      <p className="mt-2.5 text-xs text-body">
        Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
      </p>
      <p className="mt-2.5 flex gap-2 text-[13px] font-semibold sm:tracking-[-0.2px] sm:whitespace-nowrap text-ink-900">
        <span aria-hidden className="mt-[4.5px] size-2 shrink-0 rounded-full bg-ink-900" />
        Available to you — under 10,000 Instagram followers
      </p>
      <p className="mt-2.5 text-xs text-body">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
    </Panel>
  );
}
