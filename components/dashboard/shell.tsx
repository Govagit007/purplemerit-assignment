"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { useFlow, useGuardedFlow } from "@/lib/flow-store";
import { useBookings } from "@/lib/bookings-store";
import { activeCalls } from "@/lib/bookings";
import { parseClockParam, setDemoTime, useNow } from "@/lib/demo-clock";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Sidebar } from "./sidebar";
import { ToastProvider } from "./toast";
import { CallNotification } from "./calls";

export function DashboardShell({ children }: { children: ReactNode }) {
  const flow = useGuardedFlow((s) => !!s.signedIn && !!s.profile, useFlow()?.signedOutTo ?? "/signin");
  const bookings = useBookings();
  const pathname = usePathname();
  const now = useNow();
  const [menuOpen, setMenuOpen] = useState(false);

  // `?at=16:01` jumps the demo clock (see lib/demo-clock.ts).
  useEffect(() => {
    const minutes = parseClockParam(new URLSearchParams(window.location.search).get("at"));
    if (minutes !== null) {
      setDemoTime(minutes);
      window.location.replace(window.location.pathname);
    }
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  // Keep the page in the tree (hidden) while storage loads or the guard redirects: Next validates every
  // segment for instant navigation and warns when a layout drops its children. Pages render nothing until ready.
  if (!flow?.profile || !bookings) {
    return (
      <ToastProvider>
        <div hidden>{children}</div>
      </ToastProvider>
    );
  }
  const profileFlow = { ...flow, profile: flow.profile };
  const nextCall = bookings.setUp ? activeCalls(bookings.calls, now)[0] : undefined;

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-white font-auth lg:grid lg:grid-cols-[266px_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-dvh border-r border-rail-line bg-rail lg:block">
          <Sidebar flow={profileFlow} />
        </aside>

        {/* Below lg the rail becomes a slide-over menu. */}
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hairline bg-white/90 px-4 backdrop-blur lg:hidden">
          <span className="flex items-center gap-2 text-[16px] font-semibold text-ink-900">
            <span aria-hidden className="size-5 rounded-[5px] bg-ink-900" />
            Creators.app
          </span>
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="rounded-lg p-2 text-ink-900 hover:bg-surface"
          >
            <MenuIcon className="size-5" />
          </button>
        </div>
        <div
          className={cn("fixed inset-0 z-50 lg:hidden", !menuOpen && "pointer-events-none")}
          aria-hidden={!menuOpen}
          inert={!menuOpen}
        >
          <div
            onClick={() => setMenuOpen(false)}
            className={cn("absolute inset-0 bg-ink-900/40 transition-opacity duration-300", menuOpen ? "opacity-100" : "opacity-0")}
          />
          <div
            className={cn(
              "absolute inset-y-0 left-0 w-[280px] max-w-[85vw] bg-rail shadow-xl transition-transform duration-300 ease-out-soft",
              menuOpen ? "translate-x-0" : "-translate-x-full",
            )}
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="absolute top-5 right-4 rounded-lg p-1.5 text-ink-700 hover:bg-black/5"
            >
              <CloseIcon className="size-5" />
            </button>
            <Sidebar flow={profileFlow} onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>

        <main className="min-w-0 px-4 pt-8 pb-28 sm:px-6 lg:pt-10 lg:pr-10 lg:pb-12 lg:pl-[34px]">
          <div className="mx-auto max-w-[1180px]">{children}</div>
        </main>
      </div>
      {!pathname.startsWith("/bookings") && <CallNotification call={nextCall} now={now} />}
    </ToastProvider>
  );
}
