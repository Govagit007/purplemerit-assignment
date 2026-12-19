"use client";

import type { ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import { CalendarIcon, CallIcon, ClockIcon, VideoIcon, WalletIcon } from "@/components/ui/icons";
import { Btn, Chip } from "@/components/dashboard/ui";
import { fmtCallWhen, fmtRespondIn, firstName, modeLabel, rupees, type Call, type CallRequest } from "@/lib/bookings";

type Props = {
  call: Call | CallRequest | null;
  now: number;
  timezone: string;
  onClose: () => void;
  onAccept: (req: CallRequest) => void;
  onDecline: (req: CallRequest) => void;
  busy: boolean;
};

const isRequest = (c: Call | CallRequest): c is CallRequest => "respondBy" in c;

/** Right-hand side panel with everything about one request or booked call. */
export function CallDrawer({ call, now, timezone, onClose, onAccept, onDecline, busy }: Props) {
  return (
    <Modal open={!!call} onClose={onClose} labelledBy="call-drawer-title" className="drawer dim" dismissOnBackdrop>
      {call && (
        <div className="flex h-full flex-col gap-5 bg-white p-7 leading-[normal]">
          <header className="flex gap-3.5 border-b border-hairline pb-5">
            <span aria-hidden className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-surface text-xl font-semibold text-heading">
              {call.caller.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="call-drawer-title" className="text-[19px] leading-[25px] font-semibold text-ink-900">
                {call.caller.name}
              </h2>
              <p className="mt-1 text-[13px] text-body">
                {call.caller.handle ? `@${call.caller.handle}` : "Brand"}
                {call.caller.fanSince && ` · Fan since ${call.caller.fanSince}`}
              </p>
              {isRequest(call) && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {call.caller.history && <Chip>{call.caller.history}</Chip>}
                  <Chip tone="warn">
                    <ClockIcon className="size-[11px]" />
                    Respond in {fmtRespondIn(call.respondBy - now)}
                  </Chip>
                </div>
              )}
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="-mt-1 -mr-1.5 self-start rounded-lg px-1.5 py-0.5 text-base text-body transition-colors hover:bg-surface hover:text-ink-900"
            >
              <span aria-hidden>✕</span>
            </button>
          </header>

          <dl className="flex flex-1 flex-col gap-3.5 overflow-y-auto">
            <Detail icon={call.mode === "video" ? <VideoIcon /> : <CallIcon />} label="Call">
              {modeLabel(call.mode)} call · {call.minutes} min
            </Detail>
            <Detail
              icon={<CalendarIcon />}
              label="When"
              note={
                isRequest(call) && call.competing > 0
                  ? `${call.competing} other request${call.competing > 1 ? "s" : ""} for this time — the first one you accept gets the slot`
                  : undefined
              }
            >
              {fmtCallWhen(call)} {timezone}
            </Detail>
            <Detail
              icon={<WalletIcon />}
              label="Payment"
              note={
                isRequest(call)
                  ? `Held safely until you accept. Refunded to ${firstName(call)} automatically if you decline.`
                  : "Paid out to your wallet after the call."
              }
            >
              {rupees(call.price)} paid
            </Detail>

            {call.message && (
              <div className="mt-1.5 flex flex-col gap-1.5 rounded-xl bg-surface px-4 py-3.5">
                <p className="text-xs font-semibold text-body">Message from {firstName(call)}</p>
                <p className="text-sm leading-[21px] text-heading">“{call.message}”</p>
              </div>
            )}
          </dl>

          {isRequest(call) && (
            <footer className="flex items-center justify-end gap-2.5 border-t border-hairline pt-4 max-sm:grid max-sm:grid-cols-2">
              <Btn tone="danger-outline" size="head" className="h-[42px]" disabled={busy} onClick={() => onDecline(call)}>
                Decline
              </Btn>
              <Btn size="head" className="h-10" loading={busy} onClick={() => onAccept(call)}>
                Accept
              </Btn>
            </footer>
          )}
        </div>
      )}
    </Modal>
  );
}

function Detail({ icon, label, note, children }: { icon: ReactNode; label: string; note?: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface text-body [&>*]:size-[15px]">{icon}</span>
      <div className="flex flex-col gap-0.5">
        <dt className="text-xs text-body">{label}</dt>
        <dd className="text-sm/[18px] font-semibold text-ink-900">{children}</dd>
        {note && <dd className="text-xs leading-[17px] text-[#8a8a96]">{note}</dd>}
      </div>
    </div>
  );
}
