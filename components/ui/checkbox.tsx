import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";

/** Native checkbox (keyboard, forms, screen readers for free) with the design's square look. */
export function Checkbox({ className, small, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { small?: boolean }) {
  return (
    <span className={cn("relative inline-flex shrink-0", small ? "size-[18px]" : "size-5", className)}>
      <input
        type="checkbox"
        className={cn(
          "peer size-full cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-[#d8d5cf] bg-white transition-colors duration-150",
          "checked:border-ink-900 checked:bg-ink-900 hover:border-disabled-ink",
          "disabled:cursor-not-allowed disabled:border-[#d8d5cf] disabled:bg-surface disabled:checked:border-[#d8d5cf] disabled:checked:bg-surface",
          "outline-none focus-visible:ring-2 focus-visible:ring-ink-900/70 focus-visible:ring-offset-2",
        )}
        {...props}
      />
      <CheckIcon className={cn("pointer-events-none absolute inset-0 m-auto scale-50 text-white opacity-0 transition-[opacity,transform] duration-150 peer-checked:scale-100 peer-checked:opacity-100 peer-disabled:text-[#8a8a96]", small ? "size-3" : "size-[13px]")} />
    </span>
  );
}
