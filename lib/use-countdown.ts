"use client";

import { useEffect, useState } from "react";

/** Seconds left until a deadline, plus a way to restart it (used for "Resend in 00:30"). */
export function useCountdown(seconds: number) {
  const [deadline, setDeadline] = useState(() => Date.now() + seconds * 1000);
  const [now, setNow] = useState(() => Date.now());
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
  const done = remaining === 0;

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [deadline, done]);

  function restart() {
    const t = Date.now();
    setNow(t);
    setDeadline(t + seconds * 1000);
  }

  return { remaining, restart };
}
