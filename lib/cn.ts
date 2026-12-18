/** Joins class names, skipping falsy values. Callers pass non-conflicting classes, so no merge logic is needed. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
