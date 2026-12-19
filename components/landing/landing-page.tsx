import Image from "next/image";
import Link from "next/link";

const NAV_ITEMS = [
  { label: "Product", href: "#product" },
  { label: "Example site", href: "/aanya" },
  { label: "Book a call", href: "/aanya/book" },
  { label: "Start free", href: "/signin" },
];

/** The marketing landing page. Also rendered blurred behind the sign-in and onboarding cards. */
export function LandingPage() {
  return (
    <>
      <header className="bg-header leading-[normal]">
        <div className="flex items-center justify-between px-6 py-4">
          <Link href="/" aria-label="Creators.app home" className="flex h-6 min-w-[110px] shrink-0 items-center gap-2">
            <span aria-hidden className="size-6 rounded-md bg-ink-900" />
            <span className="text-base leading-6 font-semibold text-ink">Creators.app</span>
          </Link>

          {/* Padding cancelled by negative margin: the hover pill doesn't move the text from its Figma position. */}
          <nav aria-label="Main" className="hidden gap-8 text-[14px] text-muted lg:flex">
            {NAV_ITEMS.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="-mx-3 -my-1.5 rounded-md px-3 py-1.5 transition-colors hover:bg-white hover:text-ink hover:shadow-[0_1px_2px_rgb(0_0_0/0.06)] focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:outline-none"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-6 text-[14px] lg:w-[466.67px] lg:justify-end">
            <Link href="/signin" className="text-[#000100] transition-opacity hover:opacity-70">
              Sign In
            </Link>
            <Link
              href="/signin"
              className="rounded-[4px] bg-ink-strong px-4 py-2 text-white transition-opacity hover:opacity-90"
            >
              Join as a Creator
            </Link>
          </div>
        </div>
      </header>

      <main className="flex min-h-[1331px] flex-1 flex-col items-center gap-5 px-6 py-24 text-center leading-[normal]">
        <p className="text-[12px] tracking-[0.1em] text-subtle uppercase">The link-in-bio that pays you</p>

        <h1 className="w-[760px] max-w-full text-[32px] leading-[normal] font-bold text-ink sm:text-[48px]">
          Turn your audience
          <br />
          into income
        </h1>

        <p className="w-[560px] max-w-full text-[18px] leading-[normal] text-muted">
          One link for your website, paid 1:1 calls, memberships and brand deals — with an AI agent that answers DMs
          and books you while you create.
        </p>

        <div className="flex gap-3 text-[14px] leading-[normal]">
          <Link
            href="/signin"
            className="rounded-[4px] bg-btn-dark px-6 py-3 text-white transition-opacity hover:opacity-90"
          >
            Get Started
          </Link>
          <Link
            href="/aanya"
            className="rounded-[4px] border border-line bg-white px-6 py-3 text-btn-dark transition-colors hover:bg-page"
          >
            See an example
          </Link>
        </div>

        <div
          id="product"
          className="relative aspect-[1000/460] w-full max-w-[1000px] shrink-0 scroll-mt-6 overflow-hidden bg-placeholder"
        >
          <Image
            src="/landing/dashboard.png"
            alt="The Creators.app bookings dashboard: call requests from fans awaiting a response, booking stats and the next call"
            fill
            sizes="(min-width: 1048px) 1000px, 100vw"
            className="object-cover object-top"
          />
        </div>
      </main>
    </>
  );
}
