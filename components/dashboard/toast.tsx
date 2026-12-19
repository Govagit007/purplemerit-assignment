"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "@/components/ui/icons";

type Toast = { id: number; message: string; action?: { label: string; onClick: () => void }; tone: Tone };
/** "success" confirms something the user did; "info" carries something to read or act on (demo codes, links). */
type Tone = "success" | "info";
type Show = (message: string, action?: Toast["action"], tone?: Tone) => void;

const ToastContext = createContext<Show>(() => {});
export const useToast = () => useContext(ToastContext);

const VISIBLE_MS = 5000;
// Info toasts hold a code or link the user has to read and use, so they stay up longer.
const INFO_VISIBLE_MS = 12000;

/** One status toast at a time, bottom-centre of the content area, announced politely to screen readers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [leaving, setLeaving] = useState(false);
  const counter = useRef(0);

  const show = useCallback<Show>((message, action, tone = "success") => {
    setLeaving(false);
    setToast({ id: ++counter.current, message, action, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const hide = setTimeout(() => setLeaving(true), toast.tone === "info" ? INFO_VISIBLE_MS : VISIBLE_MS);
    return () => clearTimeout(hide);
  }, [toast]);

  useEffect(() => {
    if (!leaving) return;
    const remove = setTimeout(() => setToast(null), 200);
    return () => clearTimeout(remove);
  }, [leaving]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* On phones, sits above a docked action bar when the page has one. */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-8 z-40 flex justify-center px-4 max-sm:[body:has([data-action-bar])_&]:bottom-[92px]">
        {toast && (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex min-h-[41px] max-w-[min(520px,100%)] items-center font-auth gap-3 rounded-xl px-4 py-3 text-[13px] leading-[18px] font-medium text-white shadow-[0_8px_24px_rgb(0_0_0/0.25)]",
              toast.tone === "info" ? "bg-ink-900" : "bg-[#2e9260]",
              leaving ? "animate-[fade-out_200ms_ease-in_forwards]" : "animate-toast-in",
            )}
          >
            {toast.tone === "info" ? <InfoIcon /> : <CheckIcon className="size-4 shrink-0" />}
            <span>{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  setLeaving(true);
                }}
                className="ml-1 shrink-0 rounded font-semibold whitespace-nowrap underline underline-offset-2 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-white"
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

function InfoIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4 shrink-0">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 7.2v3.6M8 5.2v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
