// Booking domain: types, demo seed data and pure helpers (no React, so they run under `node --test`).

/* ---------- Availability ---------- */

/** A bookable window, in minutes from midnight (end may be 1440 = midnight). */
export type Slot = { start: number; end: number };
export type DayHours = { on: boolean; slots: Slot[] };

export const DAYS = [
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"],
] as const;
export type DayKey = (typeof DAYS)[number][0];
export type Week = Record<DayKey, DayHours>;

/** Whole days nobody can book, as ISO dates (inclusive). */
export type DateRange = { id: string; from: string; to: string; note: string };
export type Rules = { breakMin: number; noticeHours: number; aheadDays: number };
export type Availability = { timezone: string; week: Week; unavailable: DateRange[]; rules: Rules };

export const RECOMMENDED_RULES: Rules = { breakMin: 15, noticeHours: 24, aheadDays: 30 };
export const DAY_MINUTES = 24 * 60;
export const STEP = 30;

export const TIMEZONES = [
  { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)", short: "IST" },
  { value: "Asia/Dubai", label: "Asia/Dubai (GST)", short: "GST" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT)", short: "SGT" },
  { value: "Europe/London", label: "Europe/London (GMT)", short: "GMT" },
  { value: "America/New_York", label: "America/New_York (ET)", short: "ET" },
];

const at = (h: number, m = 0) => h * 60 + m;

export function fmtTime(min: number): string {
  const h24 = Math.floor(min / 60) % 24;
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(min % 60).padStart(2, "0")} ${h24 < 12 ? "AM" : "PM"}`;
}

/** "10:00 AM – 1:00 PM", or "3:00 – 6:00 PM" when both ends share AM/PM. */
export function fmtRange(start: number, end: number): string {
  const a = fmtTime(start);
  const b = fmtTime(end);
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)} – ${b}` : `${a} – ${b}`;
}

export const fmtSlots = (slots: Slot[]) => slots.map((s) => fmtRange(s.start, s.end)).join(", ");

// Touching windows count as a clash: two back-to-back windows should be one longer window.
const clashes = (a: Slot, b: Slot) => a.start <= b.end && b.start <= a.end;

/** A start time that already sits inside (or on the edge of) the day's hours. */
export const isStartInUse = (slots: Slot[], t: number) => slots.some((s) => t >= s.start && t <= s.end);

export function isValidNewSlot(slots: Slot[], slot: Slot): boolean {
  return (
    slot.start >= 0 &&
    slot.end <= DAY_MINUTES &&
    slot.end > slot.start &&
    !isStartInUse(slots, slot.start) &&
    !slots.some((s) => clashes(s, slot))
  );
}

/** What the "+" button pre-fills: an hour after the last window for two hours (as in the design), else the first free gap. */
export function suggestSlot(slots: Slot[]): Slot | null {
  if (slots.length === 0) return { start: at(9), end: at(17) };
  const after = Math.max(...slots.map((s) => s.end)) + 60;
  const preferred = { start: after, end: after + 120 };
  if (isValidNewSlot(slots, preferred)) return preferred;
  for (const length of [120, 60, STEP]) {
    for (let t = 0; t + length <= DAY_MINUTES; t += STEP) {
      const slot = { start: t, end: t + length };
      if (isValidNewSlot(slots, slot)) return slot;
    }
  }
  return null;
}

export const sortSlots = (slots: Slot[]) => [...slots].sort((a, b) => a.start - b.start);

export const sameHours = (a: DayHours, b: DayHours) =>
  a.on && b.on && JSON.stringify(sortSlots(a.slots)) === JSON.stringify(sortSlots(b.slots));

/** Copies one day's hours onto the target days, switching them on. */
export function copyHours(week: Week, from: DayKey, targets: DayKey[]): Week {
  const next = { ...week };
  for (const day of targets) next[day] = { on: true, slots: week[from].slots.map((s) => ({ ...s })) };
  return next;
}

/* ---------- Calendar dates (ISO strings, UTC maths so DST never shifts a day) ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const isoOf = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export const isoOfDate = (date: Date) => isoOf(date.getFullYear(), date.getMonth(), date.getDate());

function utc(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export const daysInRange = (from: string, to: string) => Math.round((+utc(to) - +utc(from)) / 86_400_000) + 1;
export const inRange = (r: { from: string; to: string }, iso: string) => iso >= r.from && iso <= r.to;

/** "Tue, Oct 20" */
export function fmtIsoDay(iso: string) {
  const d = utc(iso);
  return `${WEEKDAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

/** The two-line date badge: { month: "OCT", days: "15–18" }. */
export function fmtRangeBadge(r: { from: string; to: string }) {
  const a = utc(r.from);
  const b = utc(r.to);
  const sameMonth = a.getUTCMonth() === b.getUTCMonth();
  const month = sameMonth ? MONTHS[a.getUTCMonth()] : `${MONTHS[a.getUTCMonth()]}–${MONTHS[b.getUTCMonth()]}`;
  const days = r.from === r.to ? `${a.getUTCDate()}` : `${a.getUTCDate()}–${b.getUTCDate()}`;
  return { month: month.toUpperCase(), days };
}

/** "Oct 15–18" */
export const fmtRangeShort = (r: { from: string; to: string }) => {
  const { month, days } = fmtRangeBadge(r);
  return `${month.charAt(0)}${month.slice(1).toLowerCase()} ${days}`;
};

export const fmtMonthTitle = (y: number, m: number) =>
  `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m]} ${y}`;

/** Monday-first month grid; null cells pad the first week. */
export function monthGrid(y: number, m: number): (string | null)[] {
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => isoOf(y, m, i + 1))];
}

/* ---------- Calls ---------- */

export type CallMode = "video" | "voice";
export type Caller = {
  name: string;
  handle?: string;
  kind: "fan" | "brand";
  history?: string;
  fanSince?: string;
  /** Profile photo; callers without one get a letter avatar. */
  photo?: string;
};
export type Call = {
  id: string;
  caller: Caller;
  mode: CallMode;
  /** Epoch ms in the viewer's local time. */
  start: number;
  minutes: number;
  price: number;
  message?: string;
};
export type CallRequest = Call & { respondBy: number; competing: number };

export const MINUTE = 60_000;
export const JOIN_WINDOW = 10 * MINUTE;

export const callEnd = (c: Call) => c.start + c.minutes * MINUTE;
export const firstName = (c: Call) => c.caller.name.split(" ")[0];
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const modeLabel = (m: CallMode) => (m === "video" ? "Video" : "Voice");

export type CallPhase = "later" | "joinable" | "live" | "ended";
export function callPhase(c: Call, now: number): CallPhase {
  if (now >= callEnd(c)) return "ended";
  if (now >= c.start) return "live";
  if (now >= c.start - JOIN_WINDOW) return "joinable";
  return "later";
}

const minuteOf = (ms: number) => {
  const d = new Date(ms);
  return d.getHours() * 60 + d.getMinutes();
};

/** "Thu, Oct 8 · 4:00 – 4:30 PM" */
export const fmtCallWhen = (c: Call) =>
  `${fmtIsoDay(isoOfDate(new Date(c.start)))} · ${fmtRange(minuteOf(c.start), minuteOf(callEnd(c)))}`;
export const fmtCallTimes = (c: Call) => fmtRange(minuteOf(c.start), minuteOf(callEnd(c)));
export const fmtClock = (ms: number) => fmtTime(minuteOf(ms));

/** "8 min", "2h 15m", "3 days" — always rounded up so a countdown never shows "0 min" early. */
export function fmtDuration(ms: number): string {
  const min = Math.max(1, Math.ceil(ms / MINUTE));
  if (min < 60) return `${min} min`;
  if (min < DAY_MINUTES) return min % 60 ? `${Math.floor(min / 60)}h ${min % 60}m` : `${min / 60}h`;
  const days = Math.round(min / DAY_MINUTES);
  return `${days} day${days === 1 ? "" : "s"}`;
}

/** "22h", or "45m" in the last hour. */
export function fmtRespondIn(ms: number): string {
  const min = Math.max(1, Math.floor(ms / MINUTE));
  return min < 60 ? `${min}m` : `${Math.floor(min / 60)}h`;
}

/** Calls falling on any day of the range, in time order. */
export const callsInRange = (calls: Call[], r: { from: string; to: string }) =>
  calls.filter((c) => inRange(r, isoOfDate(new Date(c.start)))).sort((a, b) => a.start - b.start);

/* ---------- Demo data ---------- */

/** The demo's "today": Monday 5 Oct 2026, matching the dates in the design. */
export const DEMO_DAY = { y: 2026, m: 9, d: 5 };
const on = (d: number, h: number, m = 0) => new Date(DEMO_DAY.y, DEMO_DAY.m, d, h, m).getTime();

export function seedAvailability(): Availability {
  return {
    timezone: "Asia/Kolkata",
    week: {
      mon: { on: true, slots: [{ start: at(10), end: at(13) }, { start: at(15), end: at(18) }] },
      tue: { on: true, slots: [{ start: at(10), end: at(13) }, { start: at(14), end: at(18) }] },
      wed: { on: true, slots: [{ start: at(10), end: at(18) }] },
      thu: { on: true, slots: [{ start: at(11), end: at(13) }, { start: at(14), end: at(18) }] },
      fri: { on: true, slots: [{ start: at(10), end: at(16) }] },
      sat: { on: true, slots: [{ start: at(11), end: at(14) }] },
      sun: { on: false, slots: [] },
    },
    unavailable: [{ id: "travel", from: "2026-10-15", to: "2026-10-18", note: "Travelling" }],
    rules: { ...RECOMMENDED_RULES },
  };
}

export function seedRequests(): CallRequest[] {
  return [
    {
      id: "req-priya",
      caller: { name: "Priya Sharma", photo: "/avatars/priya.png", handle: "priya.wellness", kind: "fan", history: "First-time booking", fanSince: "Aug 2026" },
      mode: "video",
      start: on(8, 16),
      minutes: 30,
      price: 1500,
      message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
      respondBy: on(6, 13, 50),
      competing: 1,
    },
    {
      id: "req-rohan",
      caller: { name: "Rohan Mehta", photo: "/avatars/rohan.png", handle: "rohan.lifts", kind: "fan", history: "Booked 2 calls before", fanSince: "Mar 2026" },
      mode: "voice",
      start: on(9, 11),
      minutes: 15,
      price: 800,
      message: "Quick fitness Q&A, following up on your last reel.",
      respondBy: on(7, 7, 50),
      competing: 0,
    },
  ];
}

export function seedCalls(): Call[] {
  return [
    { id: "call-kabir", caller: { name: "Kabir Singh", photo: "/avatars/kabir.png", handle: "kabir.codes", kind: "fan" }, mode: "video", start: on(5, 16), minutes: 30, price: 1500, message: "Want your take on my portfolio before I start applying." },
    { id: "call-ananya", caller: { name: "Ananya Rao", photo: "/avatars/ananya.png", handle: "ananya.reads", kind: "fan" }, mode: "voice", start: on(7, 18), minutes: 15, price: 800 },
    { id: "call-meera", caller: { name: "Meera Iyer", photo: "/avatars/meera.png", handle: "meera.makes", kind: "fan" }, mode: "video", start: on(10, 12), minutes: 30, price: 1500 },
    { id: "call-ananya-2", caller: { name: "Ananya Rao", photo: "/avatars/ananya.png", handle: "ananya.reads", kind: "fan" }, mode: "voice", start: on(21, 18), minutes: 15, price: 800 },
    { id: "call-mamaearth", caller: { name: "Mamaearth", kind: "brand" }, mode: "video", start: on(22, 14), minutes: 30, price: 12000 },
  ];
}

/** Booked calls that haven't ended, soonest first. */
export const activeCalls = (calls: Call[], now: number) =>
  calls.filter((c) => callEnd(c) > now).sort((a, b) => a.start - b.start);

/** Every ISO date from `from` to `to`, inclusive. */
export function isoDays(from: string, to: string): string[] {
  const start = utc(from);
  return Array.from({ length: Math.max(0, daysInRange(from, to)) }, (_, i) => {
    const d = new Date(+start + i * 86_400_000);
    return isoOf(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  });
}

/* ---------- Public booking page ---------- */

/** What fans can book. Prices match the seeded requests and calls. */
export const OFFERS = [
  { mode: "video", minutes: 30, price: 1500, blurb: "Face to face — feedback, coaching or just a chat." },
  { mode: "voice", minutes: 15, price: 800, blurb: "A quick question, answered properly." },
] as const satisfies readonly { mode: CallMode; minutes: number; price: number; blurb: string }[];

const dayKeyOf = (date: Date): DayKey => DAYS[(date.getDay() + 6) % 7][0];
const dateOfIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/**
 * Start times (epoch ms, local) a fan can request on `iso` for a call of `minutes`:
 * inside the creator's hours, not on an unavailable day, at least `noticeHours` from now,
 * within `aheadDays`, and clear of `taken` calls plus the break between calls.
 */
export function openTimes(a: Availability, iso: string, minutes: number, now: number, taken: Call[]): number[] {
  const date = dateOfIso(iso);
  const hours = a.week[dayKeyOf(date)];
  if (!hours.on || a.unavailable.some((r) => inRange(r, iso))) return [];
  const earliest = now + a.rules.noticeHours * 60 * MINUTE;
  const latest = now + a.rules.aheadDays * DAY_MINUTES * MINUTE;
  const gap = a.rules.breakMin * MINUTE;
  const out: number[] = [];
  for (const slot of sortSlots(hours.slots)) {
    for (let t = slot.start; t + minutes <= slot.end; t += STEP) {
      const start = date.getTime() + t * MINUTE;
      const end = start + minutes * MINUTE;
      if (start < earliest || start > latest) continue;
      if (taken.some((c) => start < callEnd(c) + gap && end + gap > c.start)) continue;
      out.push(start);
    }
  }
  return out;
}
