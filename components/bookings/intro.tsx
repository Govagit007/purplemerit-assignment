import Link from "next/link";
import { ArrowUpRightIcon, CalendarIcon, HandshakeIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/dashboard/ui";

/** Bookings before availability has been saved once. */
export function BookingsIntro() {
  return (
    <>
      <PageHeader title="Bookings" subtitle="Get booked for 1:1 calls by fans and brands." />

      <section className="relative mt-5 flex items-center gap-10 overflow-hidden rounded-[24px] bg-night px-6 py-10 leading-[normal] text-white sm:px-14 sm:py-[52px] xl:min-h-[404px]">
        <div className="relative z-10 flex max-w-[582px] flex-col gap-[18px]">
          <p className="text-xs font-semibold tracking-[2px] text-[#aaa8b4] uppercase">Bookings · 1:1 calls</p>
          <h2 className="text-[30px] leading-[38px] font-semibold sm:text-[38px] sm:leading-[46px]">
            Get paid for your time,
            <br className="hidden sm:block" /> and let brands come to you
          </h2>
          <p className="max-w-[520px] text-base leading-[25px] text-[#c8c7d0]">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and
            approve every request.
          </p>
          <Link
            href="/bookings/availability"
            className="group inline-flex h-12 w-fit items-center gap-2 rounded-xl bg-white px-[22px] text-[15px] font-semibold text-ink-900 transition-transform duration-200 outline-none hover:-translate-y-px active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night"
          >
            Set up bookings
            <ArrowUpRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <p className="text-[13px] text-[#9695a0]">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>
        <HeroArt />
      </section>

      <section className="mt-5 overflow-hidden rounded-[20px] border border-hairline bg-white leading-[normal]">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-hairline px-7 py-[18px] max-sm:gap-y-2 max-sm:px-5">
          <p className="flex-1 text-xs font-semibold tracking-[1.6px] text-body uppercase max-sm:basis-full max-sm:tracking-[1.2px]">Get started · 1 step + 1 optional</p>
          <span aria-hidden className="flex gap-1">
            <span className="h-1 w-7 rounded-[2px] bg-hairline" />
            <span className="h-1 w-7 rounded-[2px] bg-hairline" />
          </span>
          <p className="text-xs font-medium text-body">0 of 2 done</p>
        </div>
        <ol className="grid grid-cols-1 md:grid-cols-2">
          <li className="flex flex-col items-start gap-2.5 px-7 pt-6 pb-7 max-sm:px-5 md:border-r md:border-hairline">
            <StepNumber n={1} />
            <h3 className="text-[17px] font-semibold text-ink-900">Set your hours &amp; prices</h3>
            <p className="text-sm leading-[21px] text-body">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <Link
              href="/bookings/availability"
              className="mt-3.5 inline-flex h-[33px] items-center gap-2 rounded-[10px] bg-ink-900 px-3.5 text-[13px] font-semibold text-white transition-colors outline-none hover:bg-ink-800 focus-visible:ring-2 focus-visible:ring-ink-900/70 focus-visible:ring-offset-2"
            >
              <CalendarIcon className="size-3.5" />
              Set hours &amp; prices
            </Link>
          </li>
          <li className="flex flex-col items-start gap-2.5 border-t border-hairline px-7 pt-6 pb-7 max-sm:px-5 md:border-t-0">
            <StepNumber n={2} />
            <h3 className="flex flex-wrap items-center gap-2 text-[17px] font-semibold text-ink-900">
              Let AI take brand calls
              <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-heading">Optional</span>
            </h3>
            <p className="text-sm leading-[21px] text-body">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </li>
        </ol>
      </section>
    </>
  );
}

const StepNumber = ({ n }: { n: number }) => (
  <span className="flex size-[30px] items-center justify-center rounded-lg bg-surface text-[13px] font-semibold text-heading">{n}</span>
);

/** Decorative: a sample request card (tilted 3°) floating over rings, positioned as in the design. */
function HeroArt() {
  return (
    <div aria-hidden className="pointer-events-none relative hidden h-[300px] w-[360px] shrink-0 xl:block">
      {[
        { size: 420, at: [20, -60], alpha: 0.07 },
        { size: 300, at: [80, 0], alpha: 0.09 },
        { size: 180, at: [140, 60], alpha: 0.12 },
      ].map(({ size, at: [x, y], alpha }) => (
        <span
          key={size}
          className="absolute rounded-full border-[1.5px]"
          style={{ width: size, height: size, left: x, top: y, borderColor: `rgb(255 255 255 / ${alpha})` }}
        />
      ))}
      <div className="absolute top-[77px] left-[37px] flex h-[109px] w-[260px] rotate-3 flex-col gap-2.5 rounded-[14px] bg-white p-4 text-ink-900 shadow-[0_8px_24px_rgb(0_0_0/0.25)]">
        <div className="flex h-8 items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-xl bg-surface text-[9px] font-semibold text-heading">P</span>
          <div className="flex-1">
            <p className="text-[13px] font-semibold">Priya Sharma</p>
            <p className="text-[11px] whitespace-nowrap text-body">Video · 30 min · Thu 4:00 PM</p>
          </div>
          <span className="text-[13px] font-semibold">₹1,500</span>
        </div>
        <div className="flex items-start gap-1.5 text-[13px] font-semibold">
          <span className="flex h-[35px] w-[112px] items-center justify-center rounded-[10px] border border-hairline">Decline</span>
          <span className="flex h-[33px] w-[110px] items-center justify-center rounded-[10px] bg-ink-900 text-white">Accept</span>
        </div>
      </div>
      <span className="absolute top-[210px] left-[150px] flex h-[26px] items-center gap-1.5 rounded-full bg-white px-2.5 text-[11px] font-semibold text-ink-900 shadow-[0_8px_24px_rgb(0_0_0/0.2)]">
        <HandshakeIcon className="size-3" />
        Nike wants a collab call
      </span>
    </div>
  );
}
