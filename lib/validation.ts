// Pure validation + formatting helpers shared by every form. Covered by validation.test.ts.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/** 8+ characters with at least one letter, one number and one symbol. */
export function isStrongPassword(value: string): boolean {
  return value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value) && /[^a-z\d]/i.test(value);
}

/** Turns whatever is in the phone field (typed, pasted or our own "+91 " display) into up to 10 national digits. */
export function parsePhoneInput(raw: string): string {
  let digits = raw.replace(/^\s*\+91/, "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return digits.slice(0, 10);
}

/** "9876543210" -> "+91 98765 43210" (partial input formats progressively). */
export function formatPhone(digits: string): string {
  if (!digits) return "";
  return `+91 ${digits.slice(0, 5)}${digits.length > 5 ? ` ${digits.slice(5)}` : ""}`;
}

/** Indian mobile numbers: 10 digits starting with 6–9. */
export function isValidPhone(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits);
}

export const OTP_LENGTH = 6;

export function normalizeUsername(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 30);
}

/** 3–30 chars of a-z, 0-9, "." or "_", starting and ending with a letter or number. */
export function isValidUsername(value: string): boolean {
  return /^[a-z0-9][a-z0-9._]{1,28}[a-z0-9]$/.test(value);
}

export function suggestUsernames(
  firstName: string,
  lastName: string,
  isTaken: (username: string) => boolean,
  count = 3,
): string[] {
  const first = firstName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const last = lastName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const candidates = [
    `${first}.${last}`,
    `${first}_${last.charAt(0)}`,
    `its${first}`,
    `${first}${last}`,
    `${first}.${last}1`,
    `the.${first}`,
  ];
  return [...new Set(candidates)].filter((c) => isValidUsername(c) && !isTaken(c)).slice(0, count);
}

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_TYPES = ["image/png", "image/jpeg"];

/** Returns an error message for an unusable profile photo, or null when the file is fine. */
export function validateAvatarFile(file: { type: string; size: number }): string | null {
  if (!AVATAR_TYPES.includes(file.type)) return "Please use a PNG or JPG image.";
  if (file.size > AVATAR_MAX_BYTES) return "This file is too large. Please use a PNG or JPG under 5MB.";
  return null;
}
