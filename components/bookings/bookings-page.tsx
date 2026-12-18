"use client";

import { useBookings } from "@/lib/bookings-store";
import { useNow } from "@/lib/demo-clock";
import { BookingsIntro } from "./intro";
import { BookingsDashboard } from "./dashboard";

export function BookingsPage() {
  const state = useBookings();
  const now = useNow();
  if (!state) return null;
  return state.setUp ? <BookingsDashboard state={state} now={now} /> : <BookingsIntro />;
}
