// shortcut: in-browser mock backend with fixed demo data; replace these functions with real API calls when a backend exists.
// Every screen talks only to this module, so swapping it out touches nothing else.
import type { Profile } from "./flow-store";
import { suggestUsernames } from "./validation";

export const DEMO = {
  existingEmail: "aanya@example.com",
  password: "Creator@123",
  // Returning creators already finished onboarding, so they go straight to the dashboard.
  existingProfile: { firstName: "Aanya", lastName: "Kapoor", username: "aanya", avatarUrl: "" } satisfies Profile,
  otpCode: "123456",
  // "aanya" belongs to the existing demo account, which is also the "Username taken" example in Figma.
  takenUsernames: new Set(["aanya", "admin", "support", "creator", "maya", "mayachen"]),
};

const delay = (ms = 650) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export type AccountKind = "existing" | "new";

// Accounts live in localStorage so a sign-up is remembered across visits: next time, that email logs in.
type Account = { password: string; profile: Profile | null };
const ACCOUNTS_KEY = "creators-accounts";
const RESETS_KEY = "creators-resets";
const key = (email: string) => email.trim().toLowerCase();

function readJson<T>(storageKey: string): Record<string, T> {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? "{}");
  } catch {
    return {};
  }
}
function accounts(): Record<string, Account> {
  return { [DEMO.existingEmail]: { password: DEMO.password, profile: DEMO.existingProfile }, ...readJson<Account>(ACCOUNTS_KEY) };
}
function saveAccount(email: string, patch: Partial<Account>) {
  const all = readJson<Account>(ACCOUNTS_KEY);
  const current = accounts()[key(email)] ?? { password: "", profile: null };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify({ ...all, [key(email)]: { ...current, ...patch } }));
}

/** Accounts that finished onboarding in this browser (the demo one included), for the account switcher. */
export function rememberedAccounts(): { email: string; profile: Profile }[] {
  return Object.entries(accounts()).flatMap(([email, a]) => (a.profile ? [{ email, profile: a.profile }] : []));
}

/** True for the seeded demo account, whose password the sign-in screen shows as a hint. */
export const isDemoAccount = (email: string) => key(email) === DEMO.existingEmail;

export async function lookupAccount(email: string): Promise<AccountKind> {
  await delay();
  return accounts()[key(email)] ? "existing" : "new";
}

/** null for a wrong email/password; otherwise the account, whose profile is null until onboarding is done. */
export async function signInWithPassword(email: string, password: string): Promise<{ profile: Profile | null } | null> {
  await delay();
  const account = accounts()[key(email)];
  return account && account.password === password ? { profile: account.profile } : null;
}

export async function createAccount(email: string, password: string): Promise<void> {
  await delay(800);
  saveAccount(email, { password, profile: null });
}

/** Keeps the onboarding profile with the account, so the next log-in skips onboarding. */
export function saveAccountProfile(email: string, profile: Profile) {
  if (accounts()[key(email)]) saveAccount(email, { profile });
}

/** "Emails" a reset link; returns its token so the demo can show the link (there is no real inbox). */
export async function sendPasswordReset(email: string): Promise<string> {
  await delay();
  const token = Math.random().toString(36).slice(2, 10);
  localStorage.setItem(RESETS_KEY, JSON.stringify({ ...readJson<string>(RESETS_KEY), [key(email)]: token }));
  return token;
}

/** Whether a reset link can still be used: only the latest one sent to that email, and only once. */
export function isResetLinkValid(email: string, token: string) {
  return !!token && readJson<string>(RESETS_KEY)[key(email)] === token;
}

/** "expired" when the token isn't the latest one sent to that email (it's single-use). */
export async function resetPassword(email: string, token: string, password: string): Promise<"ok" | "expired"> {
  await delay(800);
  const resets = readJson<string>(RESETS_KEY);
  if (!token || resets[key(email)] !== token) return "expired";
  delete resets[key(email)];
  localStorage.setItem(RESETS_KEY, JSON.stringify(resets));
  saveAccount(email, { password });
  return "ok";
}

/** "Texts" a code; returns it so the demo can show the SMS (there is no real phone). */
export async function sendOtp(_phone: string): Promise<string> {
  await delay();
  return DEMO.otpCode;
}

export async function verifyOtp(_phone: string, code: string): Promise<boolean> {
  await delay();
  return code === DEMO.otpCode;
}

export async function signInWithProvider(_provider: "google" | "apple"): Promise<void> {
  await delay(900);
}

export type UsernameCheck = { available: true } | { available: false; suggestions: string[] };

export async function checkUsername(username: string, firstName: string, lastName: string): Promise<UsernameCheck> {
  await delay(450);
  const isTaken = (u: string) => DEMO.takenUsernames.has(u);
  return isTaken(username)
    ? { available: false, suggestions: suggestUsernames(firstName, lastName, isTaken) }
    : { available: true };
}

/** Pretends to upload the cropped photo; fails while the browser is offline so the "Upload failed" state is reachable. */
export async function uploadAvatar(dataUrl: string): Promise<string> {
  await delay(900);
  if (!navigator.onLine) throw new Error("offline");
  return dataUrl;
}

export async function saveAvailability(_availability: unknown): Promise<void> {
  await delay(1100);
}

export async function cancelBookedCalls(_ids: string[]): Promise<void> {
  await delay(600);
}

export async function requestBooking(_details: unknown): Promise<void> {
  await delay(900);
}

export async function respondToRequest(_id: string, _decision: "accept" | "decline", _note?: string): Promise<void> {
  await delay(500);
}
