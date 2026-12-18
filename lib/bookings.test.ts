import { test } from "node:test";
import assert from "node:assert/strict";
import {
  callPhase,
  callsInRange,
  copyHours,
  daysInRange,
  fmtDuration,
  fmtIsoDay,
  fmtRange,
  fmtRangeBadge,
  fmtRespondIn,
  isoDays,
  isValidNewSlot,
  monthGrid,
  rupees,
  sameHours,
  seedAvailability,
  seedCalls,
  suggestSlot,
  MINUTE,
} from "./bookings.ts";
import { parseClockParam } from "./demo-clock.ts";

test("time ranges drop a shared AM/PM, as in the design", () => {
  assert.equal(fmtRange(600, 780), "10:00 AM – 1:00 PM");
  assert.equal(fmtRange(900, 1080), "3:00 – 6:00 PM");
  assert.equal(fmtRange(1380, 1440), "11:00 PM – 12:00 AM");
});

test("new slots may not overlap or touch existing hours", () => {
  const slots = [{ start: 600, end: 780 }, { start: 900, end: 1080 }];
  assert.equal(isValidNewSlot(slots, { start: 1140, end: 1260 }), true);
  assert.equal(isValidNewSlot(slots, { start: 1080, end: 1200 }), false); // starts on the edge of 3–6 PM
  assert.equal(isValidNewSlot(slots, { start: 800, end: 900 }), false); // ends on the edge of 3–6 PM
  assert.equal(isValidNewSlot(slots, { start: 700, end: 840 }), false);
  assert.equal(isValidNewSlot(slots, { start: 1200, end: 1200 }), false);
});

test("suggested slot is an hour after the last one for two hours, else the first gap", () => {
  assert.deepEqual(suggestSlot([{ start: 600, end: 1080 }]), { start: 1140, end: 1260 }); // 7–9 PM
  assert.deepEqual(suggestSlot([]), { start: 540, end: 1020 });
  assert.deepEqual(suggestSlot([{ start: 60, end: 1380 }]), { start: 0, end: 30 });
  assert.equal(suggestSlot([{ start: 0, end: 1440 }]), null);
});

test("copying hours switches target days on and leaves the source untouched", () => {
  const { week } = seedAvailability();
  const next = copyHours(week, "mon", ["tue", "sun"]);
  assert.equal(sameHours(next.mon, next.tue), true);
  assert.equal(next.sun.on, true);
  assert.notEqual(next.sun.slots, next.mon.slots);
  assert.equal(sameHours(next.mon, next.wed), false);
  assert.equal(week.sun.on, false);
});

test("calendar grid starts on Monday and Oct 2026 begins on a Thursday", () => {
  const grid = monthGrid(2026, 9);
  assert.deepEqual(grid.slice(0, 4), [null, null, null, "2026-10-01"]);
  assert.equal(grid.length, 3 + 31);
  assert.equal(fmtIsoDay("2026-10-20"), "Tue, Oct 20");
  assert.equal(daysInRange("2026-10-20", "2026-10-22"), 3);
  assert.equal(daysInRange("2026-10-31", "2026-11-01"), 2);
  assert.deepEqual(isoDays("2026-10-30", "2026-11-01"), ["2026-10-30", "2026-10-31", "2026-11-01"]);
  assert.deepEqual(fmtRangeBadge({ from: "2026-10-15", to: "2026-10-18" }), { month: "OCT", days: "15–18" });
});

test("booked calls found inside an unavailable range", () => {
  const names = callsInRange(seedCalls(), { from: "2026-10-20", to: "2026-10-22" }).map((c) => c.caller.name);
  assert.deepEqual(names, ["Ananya Rao", "Mamaearth"]);
});

test("call phases around the 10-minute join window", () => {
  const call = { ...seedCalls()[0] };
  assert.equal(callPhase(call, call.start - 11 * MINUTE), "later");
  assert.equal(callPhase(call, call.start - 8 * MINUTE), "joinable");
  assert.equal(callPhase(call, call.start + 2 * MINUTE), "live");
  assert.equal(callPhase(call, call.start + 30 * MINUTE), "ended");
});

test("durations and money read like the design", () => {
  assert.equal(fmtDuration(8 * MINUTE), "8 min");
  assert.equal(fmtDuration(7.2 * MINUTE), "8 min");
  assert.equal(fmtDuration(135 * MINUTE), "2h 15m");
  assert.equal(fmtDuration(120 * MINUTE), "2h");
  assert.equal(fmtDuration(2 * 24 * 60 * MINUTE), "2 days");
  assert.equal(fmtRespondIn(22 * 60 * MINUTE + 5 * MINUTE), "22h");
  assert.equal(fmtRespondIn(45 * MINUTE), "45m");
  assert.equal(rupees(24300), "₹24,300");
});

test("demo clock param accepts 24h times only", () => {
  assert.equal(parseClockParam("16:01"), 961);
  assert.equal(parseClockParam("9:30"), 570);
  assert.equal(parseClockParam("24:00"), null);
  assert.equal(parseClockParam("4pm"), null);
  assert.equal(parseClockParam(null), null);
});

test("open times respect hours, notice, breaks, taken calls and unavailable days", async () => {
  const { openTimes } = await import("./bookings.ts");
  const a = seedAvailability();
  const now = new Date(2026, 9, 5, 15, 50).getTime();
  const clock = (ms: number) => new Date(ms).toTimeString().slice(0, 5);
  // Wed Oct 7, 10–18: 30-min calls every half hour; Ananya's 6 PM call is after closing so nothing is blocked.
  assert.deepEqual(openTimes(a, "2026-10-07", 30, now, []).map(clock).slice(0, 3), ["10:00", "10:30", "11:00"]);
  assert.equal(openTimes(a, "2026-10-07", 30, now, []).at(-1) && clock(openTimes(a, "2026-10-07", 30, now, []).at(-1)!), "17:30");
  // Less than 24h notice: Tuesday Oct 6 before 3:50 PM is gone.
  assert.equal(clock(openTimes(a, "2026-10-06", 30, now, [])[0]), "16:00");
  // A booked 4:00–4:30 call plus the 15-min break blocks 3:30–4:30 starts.
  const taken = [{ id: "x", caller: { name: "X", kind: "fan" as const }, mode: "video" as const, start: new Date(2026, 9, 8, 16).getTime(), minutes: 30, price: 0 }];
  const thu = openTimes(a, "2026-10-08", 30, now, taken).map(clock);
  assert.ok(!thu.includes("15:30") && !thu.includes("16:00") && !thu.includes("16:30") && thu.includes("17:00"));
  // Sunday is off, and Oct 15–18 is marked unavailable.
  assert.deepEqual(openTimes(a, "2026-10-11", 30, now, []), []);
  assert.deepEqual(openTimes(a, "2026-10-16", 30, now, []), []);
});
