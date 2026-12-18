"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "@/components/ui/icons";

type Toast = { id: number; message: string; action?: { label: string; onClick: () => void } };
type Show = (message: string, action?: Toast["action"]) => void;

const ToastContext = createContext<Show>(() => {});
export const useToast = () => useContext(ToastContext);

const VISIBLE_MS = 5000;

/** One status toast at a time, bottom-centre of the content area, announced politely to screen readers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [leaving, setLeaving] = useState(false);
  const counter = useRef(0);

  const show = useCallback<Show>((message, action) => {
    setLeaving(false);
    setToast({ id: ++counter.current, message, action });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const hide = setTimeout(() => setLeaving(true), VISIBLE_MS);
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
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-8 z-40 flex justify-center px-4">
        {toast && (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex min-h-[41px] items-center font-auth gap-3 rounded-xl bg-[#2e9260] px-4 py-3 text-[13px] leading-[normal] font-medium text-white shadow-[0_8px_24px_rgb(0_0_0/0.25)]",
              leaving ? "animate-[fade-out_200ms_ease-in_forwards]" : "animate-toast-in",
            )}
          >
            <CheckIcon className="size-4 shrink-0" />
            <span>{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  setLeaving(true);
                }}
                className="ml-1 rounded font-semibold underline underline-offset-2 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-white"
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
