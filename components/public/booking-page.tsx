"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useNow } from "@/lib/demo-clock";
import { addRequest, useBookings } from "@/lib/bookings-store";
import { requestBooking } from "@/lib/mock-api";
import { isValidEmail } from "@/lib/validation";
import {
  OFFERS,
  MINUTE,
  fmtClock,
  isoOfDate,
  modeLabel,
  openTimes,
  rupees,
  type CallMode,
} from "@/lib/bookings";
import { ArrowLeftIcon, CallIcon, CheckIcon, ShieldIcon, SpinnerIcon, VideoIcon } from "@/components/ui/icons";
import { usePublicCreator } from "./creator";

const DAYS_SHOWN = 14;
const MAX_NOTE = 300;

/**
 * creator.link/<username>: a fan picks a call, a day and a time from the creator's real availability,
 * and sends a request. It lands in the creator's "Needs your response" list on the Bookings page.
 */
export function BookingPage({ username }: { username: string }) {
  const creator = usePublicCreator(username);
  const bookings = useBookings();
  const now = useNow(60_000);
  const [mode, setMode] = useState<CallMode>("video");
  const [day, setDay] = useState<string | null>(null);
  const [time, setTime] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<number | null>(null);

  const offer = OFFERS.find((o) => o.mode === mode)!;
  const taken = useMemo(() => (bookings ? [...bookings.calls, ...bookings.requests] : []), [bookings]);

  const days = useMemo(() => {
    if (!bookings) return [];
    const today = new Date(now);
    return Array.from({ length: DAYS_SHOWN }, (_, i) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const iso = isoOfDate(d);
      return { iso, date: d, times: openTimes(bookings.availability, iso, offer.minutes, now, taken) };
    });
  }, [bookings, now, offer.minutes, taken]);

  if (!creator || !bookings) return null;

  const selectedDay = days.find((d) => d.iso === day) ?? days.find((d) => d.times.length) ?? null;
  const times = selectedDay?.times ?? [];
  const chosen = time !== null && times.includes(time) ? time : null;
  const first = creator.profile.firstName;
  const nameError = touched && !name.trim() ? "Add your name so " + first + " knows who’s calling." : "";
  const emailError = touched && !isValidEmail(email) ? "Enter a valid email — the call link is sent there." : "";
  const style = { "--accent": creator.accent, fontFamily: creator.font } as CSSProperties;

  async function submit() {
    setTouched(true);
    if (chosen === null || !name.trim() || !isValidEmail(email)) return;
    setSending(true);
    try {
      await requestBooking({ username, mode, start: chosen, name, email, note });
    } finally {
      setSending(false);
    }
    addRequest({
      id: `req-${Date.now()}`,
      caller: { name: name.trim(), kind: "fan", history: "First-time booking", handle: email.split("@")[0] },
      mode,
      start: chosen,
      minutes: offer.minutes,
      price: offer.price,
      message: note.trim() || undefined,
      // Unanswered requests expire after 48h, or 2h before the call.
      respondBy: Math.min(now + 48 * 60 * MINUTE, chosen - 2 * 60 * MINUTE),
      competing: 0,
    });
    setSent(chosen);
  }

  return (
    <main style={style} className="min-h-dvh bg-[#fafaf8] text-heading">
      <header className="border-b border-field bg-white">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center gap-3 px-5">
          <Link href={`/${username}`} className="flex items-center gap-2 rounded-md text-sm font-medium text-body transition-colors hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:outline-none">
            <ArrowLeftIcon className="size-4" /> creators.app/{username}
          </Link>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-body">
            <ShieldIcon className="size-3.5" /> Secure booking
          </span>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1080px] grid-cols-1 gap-6 px-5 py-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:py-12">
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-2xl border border-field bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element -- the creator's own (data URL) photo */}
            <img src={creator.profile.avatarUrl || "/site-preview/avatar.jpg"} alt="" className="size-20 rounded-full border-[3px] border-(--accent) object-cover" />
            <h1 className="mt-4 text-[22px] font-semibold text-ink-900">Book a call with {first}</h1>
            <p className="mt-1 text-sm text-body">@{username} · Yoga teacher &amp; wellness coach</p>
            <ul className="mt-5 flex flex-col gap-2.5 text-[13px] text-body">
              <li className="flex gap-2"><CheckIcon className="mt-0.5 size-3.5 shrink-0 text-(--accent)" /> 4.9 rating from 120+ calls</li>
              <li className="flex gap-2"><CheckIcon className="mt-0.5 size-3.5 shrink-0 text-(--accent)" /> {first} approves every request, usually within a day</li>
              <li className="flex gap-2"><CheckIcon className="mt-0.5 size-3.5 shrink-0 text-(--accent)" /> You’re only charged if it’s accepted</li>
            </ul>
          </div>
        </aside>

        {sent !== null ? (
          <Confirmation first={first} username={username} mode={mode} minutes={offer.minutes} price={offer.price} start={sent} email={email} />
        ) : (
          <div className="flex flex-col gap-5">
            <Step n={1} title="Choose a call">
              <div role="radiogroup" aria-label="Call type" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {OFFERS.map((o) => {
                  const Icon = o.mode === "video" ? VideoIcon : CallIcon;
                  const on = o.mode === mode;
                  return (
                    <button
                      key={o.mode}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setMode(o.mode)}
                      className={cn(
                        "flex flex-col items-start gap-2 rounded-xl border bg-white p-4 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-(--accent)",
                        on ? "border-(--accent) shadow-[0_0_0_1px_var(--accent)]" : "border-field hover:border-field-hover",
                      )}
                    >
                      <span className="flex w-full items-center gap-2">
                        <Icon className="size-4 text-(--accent)" />
                        <span className="text-[15px] font-semibold text-ink-900">
                          {modeLabel(o.mode)} call · {o.minutes} min
                        </span>
                        <span className="ml-auto text-[15px] font-semibold text-ink-900 tabular-nums">{rupees(o.price)}</span>
                      </span>
                      <span className="text-[13px] text-body">{o.blurb}</span>
                    </button>
                  );
                })}
              </div>
            </Step>

            <Step n={2} title="Pick a time" hint={`Times are in ${bookings.availability.timezone.replace("_", " ")} (IST)`}>
              <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
                {days.map((d) => {
                  const on = d.iso === selectedDay?.iso;
                  const free = d.times.length > 0;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      disabled={!free}
                      aria-pressed={on}
                      onClick={() => {
                        setDay(d.iso);
                        setTime(null);
                      }}
                      className={cn(
                        "flex w-16 shrink-0 snap-start flex-col items-center gap-0.5 rounded-xl border py-2.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--accent)",
                        on ? "border-(--accent) bg-(--accent) text-white" : free ? "border-field bg-white text-ink-900 hover:border-field-hover" : "border-transparent bg-transparent text-[#bebdc4]",
                      )}
                    >
                      <span className={cn("text-[11px] font-semibold uppercase", on ? "text-white/80" : free ? "text-body" : "")}>
                        {d.date.toLocaleDateString("en-IN", { weekday: "short" })}
                      </span>
                      <span className="text-lg font-semibold">{d.date.getDate()}</span>
                      <span className={cn("text-[10px]", on ? "text-white/80" : "text-[#8a8a96]")}>{free ? `${d.times.length} slots` : "—"}</span>
                    </button>
                  );
                })}
              </div>
              {selectedDay && (
                <div className="mt-4">
                  <p className="text-[13px] font-medium text-heading">
                    {selectedDay.date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
                  </p>
                  <div key={selectedDay.iso + mode} className="mt-2.5 grid animate-fade-in grid-cols-3 gap-2 sm:grid-cols-5">
                    {times.map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={chosen === t}
                        onClick={() => setTime(t)}
                        className={cn(
                          "h-10 rounded-lg border text-[13px] font-medium tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--accent)",
                          chosen === t ? "border-(--accent) bg-(--accent) text-white" : "border-field bg-white text-ink-900 hover:border-(--accent)",
                        )}
                      >
                        {fmtClock(t)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {touched && chosen === null && <p className="mt-3 text-[13px] text-[#be2828]">Pick a time to continue.</p>}
            </Step>

            <Step n={3} title="Your details">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Name" error={nameError}>
                  <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your full name" aria-invalid={!!nameError} className={inputCls(!!nameError)} />
                </Field>
                <Field label="Email" error={emailError}>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" placeholder="you@email.com" aria-invalid={!!emailError} className={inputCls(!!emailError)} />
                </Field>
              </div>
              <Field label={`Anything ${first} should know?`} optional className="mt-4">
                <textarea
                  value={note}
                  maxLength={MAX_NOTE}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="What would you like to talk about?"
                  className={cn(inputCls(false), "h-auto resize-none py-3 leading-[21px]")}
                />
              </Field>
            </Step>

            <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-4 border-t border-field bg-white/95 px-5 py-4 backdrop-blur sm:static sm:mx-0 sm:rounded-2xl sm:border">
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-ink-900">
                  {modeLabel(mode)} call · {offer.minutes} min · {rupees(offer.price)}
                </p>
                <p className="text-body">
                  {chosen !== null && selectedDay
                    ? `${selectedDay.date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} at ${fmtClock(chosen)}`
                    : "Pick a time above"}
                </p>
              </div>
              <button
                type="button"
                onClick={submit}
                disabled={sending}
                className="relative ml-auto inline-flex h-12 items-center justify-center rounded-xl bg-(--accent) px-6 text-[15px] font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-80 max-sm:w-full"
              >
                <span className={cn(sending && "opacity-0")}>Request booking</span>
                {sending && <SpinnerIcon className="absolute size-5 animate-spin" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

const inputCls = (invalid: boolean) =>
  cn(
    "block h-12 w-full rounded-xl border bg-white px-4 text-[15px] text-ink-900 transition-colors outline-none placeholder:text-[#a09fa8] focus:border-(--accent)",
    invalid ? "border-[#d94848]" : "border-field",
  );

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-field bg-white p-5 sm:p-6">
      <h2 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-base font-semibold text-ink-900">
        <span className="flex size-6 items-center justify-center rounded-full bg-(--accent) text-xs text-white">{n}</span>
        {title}
        {hint && <span className="text-xs font-normal text-[#8a8a96] sm:ml-auto">{hint}</span>}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({ label, error, optional, className, children }: { label: string; error?: string; optional?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("block", className)}>
      <span className="text-[13px] font-medium text-heading">
        {label} {optional && <span className="font-normal text-[#8a8a96]">(optional)</span>}
      </span>
      <span className="mt-1.5 block">{children}</span>
      {error && <span className="mt-1.5 block text-xs text-[#be2828]" role="alert">{error}</span>}
    </label>
  );
}

function Confirmation(props: { first: string; username: string; mode: CallMode; minutes: number; price: number; start: number; email: string }) {
  const { first, username, mode, minutes, price, start, email } = props;
  const when = new Date(start).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="flex animate-step-in flex-col items-center rounded-2xl border border-field bg-white px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-[#eafaf0]">
        <CheckIcon className="size-7 text-[#2e9260]" />
      </span>
      <h2 className="mt-5 text-2xl font-semibold text-ink-900">Request sent</h2>
      <p className="mt-2 max-w-[420px] text-[15px] text-body">
        {first} will confirm within 48 hours. We’ll email <span className="font-medium text-ink-900">{email}</span> the call link, and you’re only charged once it’s accepted.
      </p>
      <dl className="mt-6 w-full max-w-[420px] divide-y divide-field rounded-xl border border-field text-left text-sm">
        <Row k="Call" v={`${modeLabel(mode)} · ${minutes} min`} />
        <Row k="When" v={`${when} · ${fmtClock(start)}`} />
        <Row k="Price" v={`${rupees(price)} · charged on approval`} />
      </dl>
      <Link
        href={`/${username}`}
        className="mt-7 inline-flex h-11 items-center rounded-xl border border-field px-5 text-sm font-semibold text-ink-900 transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:outline-none"
      >
        Back to {first}’s page
      </Link>
    </div>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-4 px-4 py-3">
    <dt className="text-body">{k}</dt>
    <dd className="text-right font-medium text-ink-900">{v}</dd>
  </div>
);
