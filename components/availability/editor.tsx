"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { isoOfDate, TIMEZONES, type Availability } from "@/lib/bookings";
import { commitAvailability, useBookings, type BookingsState } from "@/lib/bookings-store";
import { saveAvailability } from "@/lib/mock-api";
import { demoNow } from "@/lib/demo-clock";
import { useFlow } from "@/lib/flow-store";
import { cn } from "@/lib/cn";
import { Listbox } from "@/components/ui/listbox";
import { Modal } from "@/components/ui/modal";
import { ArrowLeftIcon, ArrowUpRightIcon, GlobeIcon, LinkIcon } from "@/components/ui/icons";
import { Btn, PageHeader } from "@/components/dashboard/ui";
import { GuardedLink, setLeaveGuard } from "@/components/dashboard/guarded-link";
import { useToast } from "@/components/dashboard/toast";
import { WeeklyHours } from "./weekly-hours";
import { UnavailableDays } from "./unavailable-days";
import { BarterCard, BookingRules } from "./booking-rules";

export function AvailabilityEditor() {
  const state = useBookings();
  return state ? <Editor state={state} /> : null;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function Editor({ state }: { state: BookingsState }) {
  const saved = state.availability;
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraft] = useState<Availability>(saved);
  const [saving, setSaving] = useState(false);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const dirty = !same(draft, saved);
  const today = isoOfDate(new Date(demoNow()));

  // In-app links and tab close both check for unsaved work.
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    dirtyRef.current = dirty;
  });
  useEffect(() => {
    setLeaveGuard((href) => {
      if (!dirtyRef.current || href === "/bookings/availability") return false;
      setLeaveTo(href);
      return true;
    });
    return () => setLeaveGuard(null);
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(): Promise<boolean> {
    setSaving(true);
    try {
      await saveAvailability(draft);
      commitAvailability(draft);
      toast("Availability saved · Your booked calls stay as they are");
      return true;
    } catch {
      toast("Couldn’t save your availability. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  function leave(href: string) {
    dirtyRef.current = false;
    setLeaveTo(null);
    router.push(href);
  }

  return (
    <>
      <GuardedLink
        href="/bookings"
        className="flex w-fit items-center gap-1.5 rounded-md text-[13px] leading-[normal] font-medium text-body transition-colors outline-none hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-ink-900/60 lg:-mt-3"
      >
        <ArrowLeftIcon className="size-3.5" />
        Bookings
      </GuardedLink>

      <div className="mt-6">
        <PageHeader
          small
          title="Availability"
          subtitle="Set when people can book you, and what your calls cost."
          actions={
            <>
              <Listbox
                label="Time zone"
                align="end"
                value={draft.timezone}
                options={TIMEZONES.map((t) => ({ value: t.value, label: t.label }))}
                onChange={(timezone) => setDraft({ ...draft, timezone })}
                leading={<GlobeIcon className="size-3.5 text-body" />}
                triggerClassName="h-[39px] gap-2 rounded-[10px] border border-hairline bg-white px-3.5 text-[13px] leading-[normal] font-medium text-heading hover:border-field-hover"
              />
              <Btn
                size="head"
                className={cn("h-10 max-sm:hidden", saving && "pointer-events-none")}
                disabled={!dirty}
                aria-busy={saving || undefined}
                onClick={save}
              >
                {saving ? "Saving…" : "Save availability"}
              </Btn>
            </>
          }
        />
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <WeeklyHours week={draft.week} onChange={(week) => setDraft({ ...draft, week })} />
        <div className="space-y-4">
          <UnavailableDays
            ranges={draft.unavailable}
            calls={state.calls}
            today={today}
            onChange={(unavailable) => setDraft({ ...draft, unavailable })}
          />
          <BookingRules rules={draft.rules} onChange={(rules) => setDraft({ ...draft, rules })} />
          <BarterCard />
        </div>
      </div>

      <BookingLinkPill />
      <div aria-hidden className="h-20 sm:hidden" />
      <MobileActionBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setDraft(saved)} />

      <Modal open={!!leaveTo} onClose={() => setLeaveTo(null)} labelledBy="leave-title" className="dim" dismissOnBackdrop>
        <div className="flex w-[440px] max-w-full flex-col gap-3.5 rounded-[18px] bg-white p-6 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.2)]">
          <h2 id="leave-title" className="text-lg/[23px] font-semibold text-ink-900">
            Save changes to availability?
          </h2>
          <p className="text-sm leading-[21px] text-body">
            You changed your {same(draft.week, saved.week) ? "availability settings" : "weekly hours"}. If you leave now, these changes
            won’t be saved.
          </p>
          <div className="grid grid-cols-2 items-start gap-2.5">
            <Btn tone="outline" size="head" className="h-[42px]" disabled={saving} onClick={() => leaveTo && leave(leaveTo)}>
              Discard
            </Btn>
            <Btn
              size="head"
              className="h-10"
              loading={saving}
              onClick={async () => {
                const target = leaveTo;
                if (target && (await save())) leave(target);
              }}
            >
              Save and leave
            </Btn>
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => setLeaveTo(null)}
            className="mx-auto rounded-md px-2 text-[13px] font-semibold text-heading outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ink-900/60"
          >
            Keep editing
          </button>
        </div>
      </Modal>
    </>
  );
}

function BookingLinkPill() {
  const flow = useFlow();
  const toast = useToast();
  const link = `creator.link/${flow?.profile?.username ?? ""}`;

  return (
    <div className="fixed right-4 bottom-4 z-20 flex h-[53px] animate-toast-in max-sm:hidden items-center gap-2.5 rounded-full border border-hairline bg-white pr-2 pl-4 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.14)] sm:right-8 sm:bottom-6">
      <GlobeIcon className="size-4 shrink-0 text-body" />
      <span className="hidden min-w-0 sm:block">
        <span className="block text-[11px] font-medium text-body">Your booking page</span>
        <span className="block truncate text-[13px] font-semibold text-ink-900">{link}</span>
      </span>
      <Btn
        tone="outline"
        size="pill"
        className="h-[35px]"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(`${location.origin}/${flow?.profile?.username ?? ""}/book`);
            toast("Booking link copied");
          } catch {
            toast(`Copy this link: ${link}`);
          }
        }}
      >
        Copy
      </Btn>
      {/* Same-origin new tab without noopener, so it inherits this tab's demo session (sessionStorage). */}
      <a
        href={`/${flow?.profile?.username ?? ""}/book`}
        target="_blank"
        className="inline-flex h-[33px] items-center gap-2 rounded-full bg-ink-900 px-3.5 text-[13px] font-semibold text-white transition-colors outline-none hover:bg-ink-800 focus-visible:ring-2 focus-visible:ring-ink-900/60 focus-visible:ring-offset-2"
      >
        <ArrowUpRightIcon className="size-3.5" />
        Open
      </a>
    </div>
  );
}

/**
 * Phones only: a bar docked to the bottom edge instead of the floating pill and the header's Save button.
 * It shows the booking link while everything is saved, and turns into Save / Discard once something changes.
 */
function MobileActionBar({ dirty, saving, onSave, onDiscard }: { dirty: boolean; saving: boolean; onSave: () => void; onDiscard: () => void }) {
  const flow = useFlow();
  const toast = useToast();
  const username = flow?.profile?.username ?? "";
  const link = `creator.link/${username}`;
  const iconBtn = "flex size-10 shrink-0 items-center justify-center rounded-[10px] border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ink-900/60";

  return (
    <div
      data-action-bar
      className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-white/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] leading-[normal] shadow-[0_-8px_24px_rgb(0_0_0/0.06)] backdrop-blur sm:hidden"
    >
      {dirty || saving ? (
        <div key="save" className="flex animate-fade-in items-center gap-2">
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-ink-900">Unsaved changes</span>
            <span className="block truncate text-[11px] text-body">Saved hours apply to new bookings</span>
          </span>
          <Btn tone="outline" size="row" className="h-[42px]" disabled={saving} onClick={onDiscard}>
            Discard
          </Btn>
          <Btn size="row" className="h-10 min-w-[76px]" loading={saving} onClick={onSave}>
            Save
          </Btn>
        </div>
      ) : (
        <div key="link" className="flex animate-fade-in items-center gap-2">
          <GlobeIcon className="size-4 shrink-0 text-body" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium text-body">Your booking page</span>
            <span className="block truncate text-[13px] font-semibold text-ink-900">{link}</span>
          </span>
          <button
            type="button"
            aria-label="Copy booking link"
            className={cn(iconBtn, "border-hairline bg-white text-ink-900 active:bg-surface")}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${location.origin}/${username}/book`);
                toast("Booking link copied");
              } catch {
                toast(`Copy this link: ${link}`);
              }
            }}
          >
            <LinkIcon className="size-4" />
          </button>
          {/* Same-origin new tab without noopener, so it inherits this tab's demo session (sessionStorage). */}
          <a href={`/${username}/book`} target="_blank" aria-label="Open booking page" className={cn(iconBtn, "border-ink-900 bg-ink-900 text-white active:bg-ink-800")}>
            <ArrowUpRightIcon className="size-4" />
          </a>
        </div>
      )}
    </div>
  );
}
