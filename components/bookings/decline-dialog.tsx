"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Modal } from "@/components/ui/modal";
import { Checkbox } from "@/components/ui/checkbox";
import { WalletIcon } from "@/components/ui/icons";
import { Btn } from "@/components/dashboard/ui";
import { firstName, fmtClock, fmtIsoDay, isoOfDate, modeLabel, rupees, type CallRequest } from "@/lib/bookings";

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
const MAX_NOTE = 300;

export type DeclineDetails = { reason: string; note: string; sendLink: boolean };

type Props = {
  request: CallRequest | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: (req: CallRequest, details: DeclineDetails) => void;
};

export function DeclineDialog({ request, busy, onClose, onConfirm }: Props) {
  return (
    <Modal open={!!request} onClose={onClose} labelledBy="decline-title" className="dim" dismissOnBackdrop>
      {/* Keyed so every request starts with a fresh form. */}
      {request && <DeclineForm key={request.id} request={request} busy={busy} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  );
}

function DeclineForm({ request, busy, onClose, onConfirm }: Props & { request: CallRequest }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const name = firstName(request);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onConfirm(request, { reason, note: note.trim(), sendLink });
      }}
      className="flex w-[560px] max-w-full flex-col gap-[18px] rounded-[18px] bg-white p-7 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.2)]"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-[3px]">
          <h2 id="decline-title" className="text-[19px] leading-[25px] font-semibold text-ink-900">
            Decline {name}’s request?
          </h2>
          <p className="text-[13px] text-body">
            {fmtIsoDay(isoOfDate(new Date(request.start)))} · {fmtClock(request.start)} · {modeLabel(request.mode)} · {request.minutes} min ·{" "}
            {rupees(request.price)}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mr-1.5 rounded-lg px-1.5 py-0.5 text-[15px] text-body transition-colors hover:bg-surface hover:text-ink-900"
        >
          <span aria-hidden>✕</span>
        </button>
      </div>

      <fieldset>
        <legend className="text-[13px] font-semibold text-heading">Reason</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <label
              key={r}
              className={cn(
                "inline-flex h-[33px] cursor-pointer items-center rounded-full border px-3 text-[13px] font-medium transition-colors duration-150 has-focus-visible:ring-2 has-focus-visible:ring-ink-900/60 has-focus-visible:ring-offset-2",
                reason === r ? "border-ink-900 bg-ink-900 text-white" : "border-hairline text-heading hover:border-field-hover",
              )}
            >
              <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="sr-only" />
              {r}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
      <label htmlFor="decline-note" className="block text-[13px] font-semibold text-heading">
        Message for {name} <span className="ml-0.5 font-normal text-[#8a8a96]">(optional)</span>
      </label>
      <p id="decline-note-hint" className="mt-1.5 text-xs leading-[17px] text-body">
        {name} will see this. A short note on why helps.
      </p>
      <div className="relative mt-1.5">
        <textarea
          id="decline-note"
          aria-describedby="decline-note-hint"
          rows={3}
          maxLength={MAX_NOTE}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={`e.g. “So sorry ${name}, I’m travelling that day — would love to chat another time!”`}
          className="block h-[91px] w-full resize-none rounded-[10px] border border-hairline px-3.5 pt-3 pb-6 text-sm leading-[21px] text-ink-900 transition-[border-color,box-shadow] outline-none placeholder:text-[#a09fa8] focus:border-ink-900 focus:shadow-[0_0_0_0.5px_var(--color-ink-900)]"
        />
        <span aria-live="polite" className="pointer-events-none absolute right-3.5 bottom-2.5 text-[11px] text-[#8a8a96] tabular-nums">
          {note.length} / {MAX_NOTE}
        </span>
      </div>
      </div>

      <label className="flex cursor-pointer gap-2.5">
        <Checkbox small checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
        <span>
          <span className="block text-sm/[18px] font-medium text-ink-900">Send my booking link so {name} can pick another time</span>
          <span className="mt-0.5 block text-xs text-body">They’ll see your open times for the next 30 days.</span>
        </span>
      </label>

      <p className="flex min-h-[37px] items-center gap-2 rounded-[10px] bg-surface px-3 py-2.5 text-xs leading-[17px] text-heading">
        <WalletIcon className="size-3.5 shrink-0 text-body" />
        {name} gets {rupees(request.price)} back automatically. The slot opens up for others.
      </p>

      <div className="flex items-start justify-end gap-2.5">
        <Btn tone="outline" size="head" className="h-[42px]" onClick={onClose} disabled={busy}>
          Cancel
        </Btn>
        <Btn type="submit" tone="danger" size="head" className="h-10" loading={busy}>
          Decline request
        </Btn>
      </div>
    </form>
  );
}
