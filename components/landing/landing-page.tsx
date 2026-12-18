import Link from "next/link";

const NAV_ITEMS = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"];

/** The dummy landing page. Also rendered blurred behind the sign-in and onboarding cards. */
export function LandingPage() {
  return (
    <>
      <header className="bg-header leading-[normal]">
        <div className="flex items-center justify-between px-6 py-4">
          <Link href="/" aria-label="Creators.app home" className="h-6 w-[110px] shrink-0 bg-logo" />

          <nav aria-label="Main" className="hidden gap-8 bg-white text-[14px] text-muted lg:flex">
            {NAV_ITEMS.map((item) => (
              <a key={item} href="#" className="transition-colors hover:text-ink">
                {item}
              </a>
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
        <p className="text-[12px] tracking-[0.1em] text-subtle uppercase">Placeholder eyebrow text</p>

        <h1 className="w-[760px] max-w-full text-[32px] leading-[normal] font-bold text-ink sm:text-[48px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>

        <p className="w-[560px] max-w-full text-[18px] leading-[normal] text-muted">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until
          content is finalized.
        </p>

        <div className="flex gap-3 text-[14px] leading-[normal]">
          <Link
            href="/signin"
            className="rounded-[4px] bg-btn-dark px-6 py-3 text-white transition-opacity hover:opacity-90"
          >
            Get Started
          </Link>
          <a
            href="#"
            className="rounded-[4px] border border-line bg-white px-6 py-3 text-btn-dark transition-colors hover:bg-page"
          >
            Learn More
          </a>
        </div>

        <div className="flex aspect-[1000/460] shrink-0 w-full max-w-[1000px] items-center justify-center bg-placeholder text-[14px] text-subtle">
          IMAGE PLACEHOLDER
        </div>
      </main>
    </>
  );
}
