"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useDismiss } from "@/lib/use-dismiss";
import { CheckIcon, ChevronDownIcon } from "./icons";

export type Option<T> = { value: T; label: string; disabled?: boolean; hint?: string };

type ListboxProps<T> = {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  label: string;
  /** Trigger look; the chevron is added after the children. */
  triggerClassName?: string;
  leading?: ReactNode;
  footer?: ReactNode;
  align?: "start" | "end";
  menuClassName?: string;
};

/** Select-only combobox following the WAI-ARIA listbox pattern, so options can carry hints like "In use". */
export function Listbox<T extends string | number>({
  value,
  options,
  onChange,
  label,
  triggerClassName,
  leading,
  footer,
  align = "start",
  menuClassName,
}: ListboxProps<T>) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.find((o) => o.value === value);

  useDismiss(root, open, () => close(false));

  function openMenu() {
    const index = options.findIndex((o) => o.value === value);
    setActive(index >= 0 ? index : options.findIndex((o) => !o.disabled));
    setOpen(true);
  }

  function close(choose: boolean) {
    if (choose && options[active] && !options[active].disabled) onChange(options[active].value);
    setOpen(false);
    trigger.current?.focus();
  }

  // Focus the list and show the selected option third from the top, as in the design.
  useLayoutEffect(() => {
    if (!open || !list.current) return;
    list.current.focus();
    const el = list.current.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (el) list.current.scrollTop = el.offsetTop - list.current.offsetTop - 2 * (el.offsetHeight + 2);
    // only on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function move(from: number, step: 1 | -1) {
    for (let i = from + step; i >= 0 && i < options.length; i += step) {
      if (!options[i].disabled) {
        setActive(i);
        list.current?.querySelector(`[data-index="${i}"]`)?.scrollIntoView({ block: "nearest" });
        return;
      }
    }
  }

  return (
    <div ref={root} className={cn("relative", open && "z-30")}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${label}: ${selected?.label ?? ""}`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            openMenu();
          }
        }}
        className={cn(
          "inline-flex items-center whitespace-nowrap outline-none transition-[border-color,background-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-ink-900/60",
          triggerClassName,
        )}
      >
        {leading}
        <span>{selected?.label}</span>
        {/* Sized by the caller via [&>.caret]: the design uses 11–12px carets. */}
        <ChevronDownIcon className={cn("caret size-3 text-body transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open && (
        <div
          className={cn(
            "absolute top-full z-30 origin-top animate-menu-in rounded-[10px] border border-hairline bg-white px-1.5 pt-1.5 pb-2.5 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.14)]",
            align === "end" ? "right-0" : "left-0",
            // Placement/width are replaced, not merged, when the caller passes its own.
            menuClassName ?? "mt-1.5 w-max min-w-full",
          )}
        >
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            aria-activedescendant={`${id}-${active}`}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") move(active, 1);
              else if (e.key === "ArrowUp") move(active, -1);
              else if (e.key === "Home") move(-1, 1);
              else if (e.key === "End") move(options.length, -1);
              else if (e.key === "Enter" || e.key === " ") close(true);
              else if (e.key === "Tab") setOpen(false);
              else return;
              if (e.key !== "Tab") e.preventDefault();
            }}
            className="flex max-h-[196px] flex-col gap-0.5 overflow-y-auto outline-none [scrollbar-width:none]"
          >
            {options.map((o, i) => (
              <li
                key={String(o.value)}
                id={`${id}-${i}`}
                data-index={i}
                role="option"
                aria-selected={o.value === value}
                aria-disabled={o.disabled || undefined}
                onPointerMove={() => !o.disabled && setActive(i)}
                onClick={() => {
                  if (o.disabled) return;
                  onChange(o.value);
                  setOpen(false);
                  trigger.current?.focus();
                }}
                className={cn(
                  "flex h-[31px] shrink-0 items-center justify-between gap-6 rounded-md px-2.5 text-[13px] transition-colors duration-100",
                  i === active && !o.disabled && "bg-surface",
                  o.value === value && "bg-surface font-semibold",
                  o.disabled ? "cursor-not-allowed text-[#bebdc4]" : "cursor-pointer text-ink-900",
                )}
              >
                {o.label}
                {o.hint ? (
                  <span className="text-[10px] font-medium">{o.hint}</span>
                ) : (
                  o.value === value && <CheckIcon className="size-3" />
                )}
              </li>
            ))}
          </ul>
          {footer && <div className="mt-0.5 border-t border-hairline pt-0.5 text-[11px] leading-[14px] text-[#8a8a96]">{footer}</div>}
        </div>
      )}
    </div>
  );
}
