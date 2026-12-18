"use client";

import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  invalid?: boolean;
  disabled?: boolean;
  describedBy?: string;
};

/**
 * One box per digit. `value` never has gaps: focus always lands on the first empty box,
 * typing/pasting fills forward, Backspace steps back.
 */
export function OtpInput({ value, onChange, length = 6, invalid, disabled, describedBy }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focusBox = (i: number) => refs.current[Math.max(0, Math.min(i, length - 1))]?.focus();
  // Handlers read the latest value from here: focus moves (and fast typists type) before React re-renders with the new prop.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  function commit(next: string) {
    latest.current = next;
    onChange(next);
  }

  function write(index: number, raw: string) {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;
    const current = latest.current;
    commit((current.slice(0, index) + digits + current.slice(index + digits.length)).slice(0, length));
    focusBox(index + digits.length);
  }

  function onKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    const current = latest.current;
    if (e.key === "Backspace") {
      e.preventDefault();
      if (current[index]) commit(current.slice(0, index) + current.slice(index + 1));
      else if (index > 0) {
        commit(current.slice(0, index - 1) + current.slice(index));
        focusBox(index - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusBox(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusBox(Math.min(index + 1, current.length));
    }
  }

  function onPaste(index: number, e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    write(index, e.clipboardData.getData("text"));
  }

  return (
    <div role="group" aria-label="Verification code" aria-describedby={describedBy} className="flex justify-between gap-2">
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={value[i] ?? ""}
          onChange={(e) => {
            const raw = e.target.value;
            // Typing into a filled box yields two chars; keep only the new one. Autofill delivers the whole code.
            const existing = latest.current[i];
            write(i, existing && raw.length === 2 ? raw.replace(existing, "") : raw);
          }}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={(e) => onPaste(i, e)}
          // Never leave a gap: clicking past the last filled box jumps back to the next empty one.
          onFocus={(e) => (i > latest.current.length ? focusBox(latest.current.length) : e.target.select())}
          autoFocus={i === 0}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          className={cn(
            "aspect-square w-full max-w-14 min-w-0 rounded-lg bg-white text-center font-sans text-xl font-medium outline-none",
            "transition-[border-color,box-shadow,color] duration-150 ease-out",
            invalid
              ? "border-[1.5px] border-danger text-danger focus:ring-4 focus:ring-danger/10"
              : "border border-field text-heading hover:border-field-hover focus:ring-4 focus:ring-ink-900/5",
          )}
        />
      ))}
    </div>
  );
}
