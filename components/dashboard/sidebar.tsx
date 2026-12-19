"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { updateFlow, type FlowState } from "@/lib/flow-store";
import { useDismiss } from "@/lib/use-dismiss";
import { rememberedAccounts } from "@/lib/mock-api";
import { ArrowLeftIcon, CalendarIcon, CheckIcon, GlobeIcon, PlusIcon, WalletIcon } from "@/components/ui/icons";
import { GuardedLink } from "./guarded-link";
import { NAV } from "./nav";

export function initials(first: string, last: string) {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-ink-900/60";

function Avatar({ text, small }: { text: string; small?: boolean }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-[#2b2b2b] font-manrope font-semibold tracking-[0.01em] text-white",
        small ? "size-6 text-[9px]" : "size-8 text-xs",
      )}
    >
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

      <AccountMenu email={flow.email} name={`${firstName} ${lastName}`} contact={contact} avatar={avatar} username={username} onNavigate={onNavigate}>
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

const menuItem =
  "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium text-heading transition-colors outline-none hover:bg-surface focus-visible:bg-surface";
const MenuRule = () => <span role="separator" className="my-1 block h-px bg-hairline" />;

type AccountMenuProps = {
  email?: string;
  name: string;
  contact: string;
  avatar: string;
  username: string;
  onNavigate?: () => void;
  children: React.ReactNode;
};

/**
 * The account card opens a menu above it: shortcuts, switching between the accounts saved in this browser,
 * adding another, and logging out. Switching and logging out keep the email, so sign-in resumes at the password.
 */
function AccountMenu({ email, name, contact, avatar, username, onNavigate, children }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useDismiss(root, open, () => {
    setOpen(false);
    button.current?.focus();
  });
  // React's autoFocus skips links, so put focus on the first item ourselves.
  useEffect(() => {
    if (open) root.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [open]);
  const others = open ? rememberedAccounts().filter((a) => a.email !== email?.trim().toLowerCase()) : [];

  function signInAs(nextEmail: string | undefined, to: string) {
    setOpen(false);
    onNavigate?.();
    // The dashboard's sign-in guard does the navigation, so it can't race a router.push to a different page.
    updateFlow({ signedIn: false, profile: undefined, phone: undefined, email: nextEmail, signedOutTo: to });
  }

  // Arrow keys move between items, as in a native menu (Tab still works too).
  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]")];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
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
          aria-label="Account"
          onKeyDown={onKeyDown}
          className="absolute inset-x-0 bottom-full z-30 mb-1.5 max-h-[calc(100dvh-120px)] origin-bottom animate-menu-in overflow-y-auto rounded-xl border border-hairline bg-white p-1.5 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.14)]"
        >
          <div className="flex items-center gap-2.5 px-2 pt-1.5 pb-2.5">
            <Avatar text={avatar} />
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold text-ink-900">{name}</span>
              <span className="block truncate text-[11px] text-hint">{contact}</span>
            </span>
          </div>
          <MenuRule />

          {/* Same-origin new tabs without noopener, so they inherit this tab's demo session (sessionStorage). */}
          <a role="menuitem" href={`/${username}`} target="_blank" className={menuItem} onClick={() => setOpen(false)}>
            <GlobeIcon className="size-4 text-body" /> View your website
          </a>
          <a role="menuitem" href={`/${username}/book`} target="_blank" className={menuItem} onClick={() => setOpen(false)}>
            <CalendarIcon className="size-4 text-body" /> Your booking page
          </a>
          <GuardedLink
            role="menuitem"
            href="/wallet"
            className={menuItem}
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
          >
            <WalletIcon className="size-4 text-body" /> Wallet & payouts
          </GuardedLink>
          <MenuRule />

          <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium tracking-[0.4px] text-hint uppercase">Switch account</p>
          <div className={cn(menuItem, "cursor-default hover:bg-transparent")} aria-current="true">
            <Avatar text={avatar} small />
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <CheckIcon className="size-3.5 text-ink-900" aria-label="Current account" />
          </div>
          {others.map((a) => (
            <button key={a.email} type="button" role="menuitem" className={menuItem} onClick={() => signInAs(a.email, "/signin/password")}>
              <Avatar text={initials(a.profile.firstName, a.profile.lastName)} small />
              <span className="min-w-0 flex-1">
                <span className="block truncate">
                  {a.profile.firstName} {a.profile.lastName}
                </span>
                <span className="block truncate text-[11px] font-normal text-hint">{a.email}</span>
              </span>
            </button>
          ))}
          <button type="button" role="menuitem" className={menuItem} onClick={() => signInAs(undefined, "/signin")}>
            <span className="flex size-6 items-center justify-center rounded-full border border-dashed border-field-hover text-body">
              <PlusIcon className="size-3" />
            </span>
            Add another account
          </button>
          <MenuRule />

          <button type="button" role="menuitem" className={cn(menuItem, "text-[#d94848]")} onClick={() => signInAs(email, "/signin")}>
            <ArrowLeftIcon className="size-4" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
