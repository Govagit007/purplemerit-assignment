"use client";

import { createSessionStore } from "./session-store";
import {
  seedAvailability,
  seedCalls,
  seedRequests,
  type Availability,
  type Call,
  type CallRequest,
} from "./bookings.ts";

export type BookingsState = {
  /** False until availability is saved once: Bookings shows the "Set up bookings" intro until then. */
  setUp: boolean;
  availability: Availability;
  requests: CallRequest[];
  calls: Call[];
};

const store = createSessionStore<BookingsState>("creators-bookings", () => ({
  setUp: false,
  availability: seedAvailability(),
  requests: seedRequests(),
  calls: seedCalls(),
}));

export const useBookings = store.useStore;

export function commitAvailability(availability: Availability) {
  store.set((s) => ({ ...s, setUp: true, availability }));
}

/** Moves a request into booked calls. Returns an undo. */
export function acceptRequest(id: string): () => void {
  return move(id, (s, req) => {
    const { respondBy, competing, ...call } = req;
    return { ...s, calls: [...s.calls, call] };
  });
}

/** Removes a request (the fan is refunded). Returns an undo. */
export function declineRequest(id: string): () => void {
  return move(id, (s) => s);
}

/** A fan's request from the public booking page; it shows up first under "Needs your response". */
export function addRequest(req: CallRequest) {
  store.set((s) => ({ ...s, requests: [req, ...s.requests] }));
}

/** Cancels the given booked calls (callers are refunded). Returns an undo that puts them back. */
export function cancelCalls(ids: string[]): () => void {
  const cancelled = store.get().calls.filter((c) => ids.includes(c.id));
  store.set((s) => ({ ...s, calls: s.calls.filter((c) => !ids.includes(c.id)) }));
  return () => store.set((s) => ({ ...s, calls: [...s.calls, ...cancelled].sort((a, b) => a.start - b.start) }));
}

function move(id: string, apply: (s: BookingsState, req: CallRequest) => BookingsState) {
  const before = store.get();
  const index = before.requests.findIndex((r) => r.id === id);
  if (index < 0) return () => {};
  const req = before.requests[index];
  store.set((s) => apply({ ...s, requests: s.requests.filter((r) => r.id !== id) }, req));
  return () =>
    store.set((s) => {
      const requests = [...s.requests];
      requests.splice(Math.min(index, requests.length), 0, req);
      return { ...s, requests, calls: s.calls.filter((c) => c.id !== id) };
    });
}
