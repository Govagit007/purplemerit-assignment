"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className?: string;
  /** Close when the dimmed area around the dialog is clicked. */
  dismissOnBackdrop?: boolean;
  children: ReactNode;
};

const EXIT_MS = 180; // matches the [data-closing] animations in globals.css

/** Thin wrapper over native <dialog>: the browser provides the focus trap, Esc handling and inert page behind it. */
export function Modal({ open, onClose, labelledBy, className, dismissOnBackdrop, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // Keeps the content rendered while the exit animation plays.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      delete dialog.dataset.closing;
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;
    dialog.dataset.closing = "";
    const timer = setTimeout(() => {
      delete dialog.dataset.closing;
      dialog.close();
      setMounted(false);
    }, EXIT_MS);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={dismissOnBackdrop ? (e) => e.target === e.currentTarget && onClose() : undefined}
      className={cn("modal", className)}
    >
      {mounted && children}
    </dialog>
  );
}
