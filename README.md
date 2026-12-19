# Creators.app — sign-in, onboarding & bookings

Frontend implementation of the Creators.app Figma assignment:

- **Login flow:** landing page, sign-in / sign-up (email, Google, Apple, phone + OTP), password and reset flows,
  profile completion with photo crop/upload.
- **Booking flow:** Bookings intro → availability set-up (weekly hours, add/copy time slots, unavailable days,
  booking rules, save with unsaved-changes guard) → bookings dashboard (requests, details panel, accept, decline
  with undo, upcoming calls, next-call card) → "call starting / live now" notifications.

Every error, empty and fallback state in the design is included.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4. No UI or animation libraries.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (node:test): validation, availability maths, dates, call states
npm run lint
npm run build
```

## Demo data (mock backend)

There is no real backend; `lib/mock-api.ts` simulates one with network latency.

| Try                                   | Result                                      |
| ------------------------------------- | ------------------------------------------- |
| Email `aanya@example.com`             | Existing account → "Enter your password" (a toast shows the demo password) |
| Any other valid email                 | New account → "Create a password"           |
| Same email again after signing up     | Remembered (saved in this browser) → "Enter your password" |
| Password `Creator@123`                | Logs in straight to Bookings (anything else: incorrect password) |
| Forgot password → Send Reset Link     | A "demo inbox" toast with **Open reset link** → set a new password → log in with it (links work once) |
| Phone number → Continue               | A "demo SMS" toast shows the code `123456` (anything else: code didn't match) |
| Account card in the sidebar → Log out | Back to sign-in with your email filled in |
| Username `aanya`, `admin`, `maya`…    | "Username taken" with suggestions (checked when you leave the field) |
| Photo over 5MB / not PNG or JPG       | File error under the avatar                 |
| Save a photo while offline (DevTools → Network → Offline) | "Upload failed" dialog with retry |
| Pick Oct 20–22 in "Add unavailable days" | Warning about the 2 calls booked on those days |

### Demo clock

The booking screens are dated Monday 5 Oct 2026, as in the design. The dashboard runs on a simulated clock
that starts at **3:50 PM** that day and then ticks in real time, so Kabir's 4:00 PM call goes from
"join opens" to "live" on its own. Add `?at=HH:MM` to any dashboard URL to jump:

| URL                         | State shown                                        |
| --------------------------- | -------------------------------------------------- |
| `/bookings?at=13:45`        | Next call in 2h 15m, join button "Opens at 3:50 PM" |
| `/home?at=15:50`            | "Starts in 10 min" notification                    |
| `/bookings?at=16:02`        | Live now: red "Join now", "Kabir is waiting"       |

## Flow

```
/                       landing
/signin                 email  ─┬─ existing → /signin/password ─→ /bookings (existing accounts skip onboarding)
                                │              └─ /signin/forgot → /signin/check-inbox → /signin/reset (from the demo inbox toast)
                                ├─ new      → /signin/create-password → /onboarding/profile → /bookings
                                └─ Google / Apple
/signin/phone           mobile number → /signin/verify (OTP) → /onboarding/profile
/onboarding/website     choose and preview your creators.app page

/bookings               intro ("Set up bookings") until availability is saved once, then the dashboard
/bookings/availability  weekly hours, unavailable days, booking rules → Save
/home                   overview: stats, pending requests, activity, links to your live site and booking page
/messages … /learn      every sidebar section has working sample content (inbox, analytics, brand deals,
                        DM automations, post calendar, wallet with withdraw, courses + referrals)
/<username>             the creator's public website, in the colour and font picked during onboarding
/<username>/book        public booking page: fans pick a call, day and time from the saved availability;
                        the request appears under "Needs your response" on /bookings
```

## Structure

```
app/
  (flow)/…                 sign-in + onboarding: blurred landing backdrop (light blur on the entry steps, stronger
                           after, as in Figma), morphing card, per-step animation
  (dashboard)/…            sidebar shell (persists), per-page enter animation, bookings, availability, home
components/
  ui/                      Button, inputs, OtpInput, Modal (<dialog> with exit animation), Listbox, Checkbox, icons
  auth/, profile/          sign-in and profile-photo pieces
  dashboard/               shell, sidebar, toasts, call notification / next-call card, leave guard, shared UI
  bookings/                intro, dashboard, details drawer, decline dialog
  availability/            editor, weekly hours (slot editor, copy menu), unavailable days (calendar), rules
lib/
  bookings.ts (+ test)     booking types, seed data and pure helpers (slots, dates, call phases, formatting)
  validation.ts (+ test)   email, password strength, phone, usernames, avatar files
  mock-api.ts              the only module that would change for a real backend
  session-store.ts         tiny sessionStorage-backed store (refresh-safe demo state)
  flow-store.ts, bookings-store.ts, demo-clock.ts
```

## Notes on decisions

- **One route per step/page** keeps back button and refresh working; layouts persist, so the auth card morphs
  its height and the dashboard sidebar stays put while content eases in.
- **Transitions** are CSS only: card morph, page fade-up, dialog pop-in/out, side panel slide, dropdown and popover
  scale-in, toast rise, list items collapsing on accept/decline. All respect `prefers-reduced-motion`.
- **Unsaved changes:** availability edits are a draft. Leaving through any in-app link opens "Save changes?"
  (the App Router has no navigation blocking, so links check a guard); closing the tab triggers the browser prompt.
- **Slot rules:** a new time window may not overlap or touch existing hours; taken times show "In use" in the
  dropdowns, and the "+" button pre-fills the next free window (an hour after the last one, as in the design).
- **Accessibility:** labelled fields, errors announced, native `<dialog>` for focus trap and Esc, WAI-ARIA listbox
  for time pickers (arrow keys, Home/End, Enter), native checkboxes, `aria-live` toasts.
- **Cancel all upcoming calls** lives in each upcoming row's ⋯ menu (the design's "universal button"); it refunds
  everyone and can be undone from the toast. The request whose details are open is outlined, as in the design.
- **Where the Figma frames disagree, one value was picked:** content starts 300px from the left on every Bookings
  page (9 of 10 frames); the newer sidebar is used everywhere; the Brands/Fans tabs that appear in some frames'
  backgrounds belong to an older variant and were left out. The demo day stays Oct 5, so the unavailable-days
  calendar greys out fewer past dates than its frame. The "Unsaved changes while switching to Pricing" state cannot
  happen because Pricing has no screen; the same dialog covers leaving the page.
- **Small, deliberate deviations:** Save stays disabled while a time slot is still being edited (so a half-typed slot
  can't be saved); the booking-link bar stays visible under the saved toast; the barter status line is set slightly
  tighter so it fits its card instead of overflowing it; the get-started label reads "1 step + 1 optional" (the
  frame's text has a typo).
- **Real content instead of the design's filler:** the Figma uses stand-in content (the landing page's "Nav 1–4",
  "Lo-Fi Dummy Headline" and image box, grey image tiles on the creator site, and "1,000 · +12" on every stat card).
  These now show real Creators.app copy, a screenshot of the product, photos and believable numbers, in the same type
  styles, sizes and positions as the frames. Photos are from Unsplash via picsum.photos (Unsplash License).
- **Page loading:** each dashboard page shows a short skeleton (about 0.65 s) before it fades in. The sidebar logo
  and "Back to dashboard" lead to Bookings, where onboarding also ends.
- **Phones (below 640px) get their own availability layout:** time slots are full-width rows with a visible
  remove button (there is no hover on touch), "Add hours" opens a full-width From/To editor, Copy opens a bottom
  sheet, and Save plus the booking link sit in a bar docked to the bottom. Desktop and tablet are unchanged
  (pixel-compared before and after).
- **Responsive:** the designs are desktop and 1440 matches them exactly; 1280 keeps the same layout, with the website preview a little narrower. Below that, the sidebar becomes a
  menu, and on phones the stat cards go 2×2, the next-call card moves above the requests, upcoming-call actions drop to
  their own line, long lines wrap instead of clipping, the side panel goes full-width and the website preview gets
  a shorter frame. Checked for horizontal overflow at 320, 375, 768, 1024, 1280 and 1440.
- **Not in the designs, so kept minimal:** the call lobby (Join shows a toast), pricing and past calls. The other
  sidebar sections and the public site/booking page aren't in Figma either; they reuse the Bookings screens' type,
  colours and components so the product feels like one app.
