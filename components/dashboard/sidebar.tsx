"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { updateFlow, type FlowState } from "@/lib/flow-store";
import { useDismiss } from "@/lib/use-dismiss";
import { GuardedLink } from "./guarded-link";
import { NAV } from "./nav";

export function initials(first: string, last: string) {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-ink-900/60";

function Avatar({ text }: { text: string }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#2b2b2b] font-manrope text-xs font-semibold tracking-[0.01em] text-white">
      {text}
    </span>
  );
}

const GroupLabel = ({ children, inset }: { children: string; inset?: boolean }) => (
  <p className={cn("h-[26px] pt-1 pb-1.5 text-xs leading-4 text-hint uppercase", inset && "pl-2.5")}>{children}</p>
);

export function Sidebar({ flow, onNavigate }: { flow: Required<Pick<FlowState, "profile">> & FlowState; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { firstName, lastName, username } = flow.profile;
  const contact = flow.email ?? flow.phone ?? `@${username}`;
  const avatar = initials(firstName, lastName);

  return (
    <nav aria-label="Dashboard" className="flex h-full flex-col gap-5 pt-[25px] pr-5 pb-[25px] pl-[21px] font-auth">
      <GuardedLink href="/bookings" onClick={onNavigate} className={cn("flex items-center gap-2 self-start rounded-md", focusRing)}>
        <span aria-hidden className="size-6 rounded-md bg-ink-900" />
        <span className="text-base leading-6 font-semibold text-heading">Creators.app</span>
      </GuardedLink>

      <div className="flex flex-col gap-2">
        <GroupLabel>Your website</GroupLabel>
        {/* Opens the live site in a new tab (same origin, so it shares this tab's demo session). */}
        <a
          href={`/${username}`}
          target="_blank"
          aria-label={`Open your website, creators.app/${username}, in a new tab`}
          className={cn(
            "flex h-14 items-center gap-2.5 rounded-xl border border-field bg-white px-3 transition-colors hover:border-field-hover",
            focusRing,
          )}
        >
          <Avatar text={avatar} />
          <span className="min-w-0 flex-1 truncate font-manrope text-[13px] font-medium text-heading">
            creators.app/{username}
          </span>
          <Image src="/icons/ph/caret-pill.svg" alt="" width={16} height={16} unoptimized />
        </a>
      </div>

      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1">
        {NAV.map(({ group, items }) => (
          <div key={group}>
            <GroupLabel inset>{group}</GroupLabel>
            <ul className="mt-0.5 flex flex-col gap-0.5">
              {items.map(({ href, label, icon: Icon, badge, darkIcon }) => {
                const current = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={href}>
                    <GuardedLink
                      href={href}
                      onClick={onNavigate}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 text-base leading-6 text-heading transition-colors duration-150",
                        current ? "h-11 border border-field bg-white" : "h-[42px] hover:bg-black/[0.035]",
                        focusRing,
                      )}
                    >
                      <Icon className={cn("size-4", darkIcon ? "text-heading" : "text-body")} />
                      <span className="flex-1">{label}</span>
                      {badge ? (
                        <span
                          className="flex size-[18px] items-center justify-center rounded-full bg-live text-xs leading-4 text-white"
                          aria-label={`${badge} new`}
                        >
                          {badge}
                        </span>
                      ) : null}
                    </GuardedLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <AccountMenu email={flow.email}>
        <Avatar text={avatar} />
        <span className="min-w-0 flex-1 text-left font-manrope leading-[normal]">
          <span className="block h-6 truncate text-sm font-semibold text-heading">
            {firstName} {lastName}
          </span>
          <span className="mt-px block h-4 truncate text-[11px] text-hint">{contact}</span>
        </span>
        <span aria-hidden className="flex flex-col gap-px">
          <Image src="/icons/ph/caret-up.svg" alt="" width={16} height={16} unoptimized />
          <Image src="/icons/ph/caret-down.svg" alt="" width={16} height={16} unoptimized />
        </span>
      </AccountMenu>
    </nav>
  );
}

/** The account card opens a small menu above it; Log out keeps the email, so signing back in starts at the password. */
function AccountMenu({ email, children }: { email?: string; children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useDismiss(root, open, () => {
    setOpen(false);
    button.current?.focus();
  });

  function logOut() {
    router.push("/signin");
    updateFlow({ signedIn: false, profile: undefined, phone: undefined, email });
  }

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-[63px] w-full items-center gap-3 rounded-xl border border-field bg-white px-2.5 transition-colors hover:border-field-hover aria-expanded:border-field-hover",
          focusRing,
        )}
      >
        {children}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute inset-x-0 bottom-full z-30 mb-1.5 origin-bottom animate-menu-in rounded-xl border border-hairline bg-white p-1.5 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.14)]"
        >
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={logOut}
            className="flex h-[35px] w-full items-center rounded-lg px-2.5 text-[13px] font-medium text-[#d94848] transition-colors outline-none hover:bg-surface focus-visible:bg-surface"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
