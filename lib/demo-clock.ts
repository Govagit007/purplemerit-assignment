"use client";

import { useEffect, useState } from "react";
import { DEMO_DAY } from "./bookings.ts";

// shortcut: the dashboard runs on a simulated clock so the design's call states (opens soon, join, live) are reachable on any real date.
// It starts at 3:50 PM on the demo day and then ticks in real time. `?at=16:01` on any dashboard URL jumps to another time.

const KEY = "creators-clock";
type Clock = { base: number; at: number };

const demoTime = (minutes: number) => new Date(DEMO_DAY.y, DEMO_DAY.m, DEMO_DAY.d, 0, minutes).getTime();
export const DEFAULT_START = demoTime(15 * 60 + 50);

/** "16:01" or "9:30" → minutes from midnight; null if it isn't a valid 24h time. */
export function parseClockParam(value: string | null): number | null {
  const match = value?.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const [h, m] = [Number(match[1]), Number(match[2])];
  return h < 24 && m < 60 ? h * 60 + m : null;
}

function read(): Clock {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Clock | null;
    if (saved) return saved;
  } catch {
    // fall through to a fresh clock
  }
  return write(DEFAULT_START);
}

function write(base: number): Clock {
  const clock = { base, at: Date.now() };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(clock));
  } catch {
    // in-memory only
  }
  return clock;
}

export function demoNow(): number {
  if (typeof window === "undefined") return DEFAULT_START;
  const clock = read();
  return clock.base + (Date.now() - clock.at);
}

export function setDemoTime(minutes: number) {
  write(demoTime(minutes));
}

/** Current demo time, re-rendering every `tickMs`. */
export function useNow(tickMs = 10_000): number {
  const [now, setNow] = useState(demoNow);
  useEffect(() => {
    const id = setInterval(() => setNow(demoNow()), tickMs);
    return () => clearInterval(id);
  }, [tickMs]);
  return now;
}
