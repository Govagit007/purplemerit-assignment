import { useEffect } from "react";

/**
 * Resets a state when its page is left. Next keeps a left page's state (React Activity), so a step that
 * navigated on success would otherwise still show its spinner when the user comes back (Edit, Back, Log out).
 */
export function useClearWhenLeft<T>(set: (value: T) => void, value: T) {
  useEffect(() => () => set(value), [set, value]);
}
