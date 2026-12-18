"use client";

import Image from "next/image";
import { useRef } from "react";
import { cn } from "@/lib/cn";
import { PlusIcon } from "@/components/ui/icons";

type AvatarPickerProps = {
  avatarUrl: string | null;
  invalid: boolean;
  describedBy?: string;
  onFile: (file: File) => void;
};

export function AvatarPicker({ avatarUrl, invalid, describedBy, onFile }: AvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pick = () => inputRef.current?.click();

  return (
    <div className="flex flex-col items-center">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // allow picking the same file again after cancelling
          if (file) onFile(file);
        }}
      />

      {avatarUrl ? (
        <>
          {/* Figma keeps the 90px upload slot and sits the 84.7px photo in its top-left corner. */}
          <span className="size-[90px]">
            <Image
              src={avatarUrl}
              alt="Your profile photo"
              width={85}
              height={85}
              unoptimized
              className="size-[84.7px] rounded-full object-cover animate-fade-in"
            />
          </span>
          <button
            type="button"
            onClick={pick}
            className="mt-1.5 rounded text-[13px] leading-[normal] font-medium text-body underline underline-offset-2 outline-none transition-colors hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-ink-900"
          >
            Replace Photo
          </button>
        </>
      ) : (
        <button
          type="button"
          id="avatar"
          onClick={pick}
          aria-label="Upload a profile photo"
          aria-describedby={describedBy}
          className={cn(
            "group relative flex size-[90px] items-center justify-center rounded-full bg-avatar outline-none",
            "transition-[box-shadow,transform] duration-200 ease-out hover:scale-[1.03] active:scale-[0.98]",
            "focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2",
            invalid && "inset-ring-2 inset-ring-danger-ring",
          )}
        >
          <Image src="/icons/user.svg" alt="" width={45} height={45} unoptimized className="transition-opacity group-hover:opacity-80" />
          <span className="absolute right-0 bottom-0 flex size-[22px] items-center justify-center rounded-full bg-heading text-white">
            <PlusIcon className="size-3" />
          </span>
        </button>
      )}
    </div>
  );
}
