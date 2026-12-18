"use client";

import { useSyncExternalStore } from "react";

/**
 * A tiny per-tab store kept in sessionStorage, so a refresh doesn't lose demo progress.
 * useStore() is null during server render / hydration, when storage isn't readable yet.
 */
export function createSessionStore<T extends object>(key: string, initial: () => T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;

  function get(): T {
    if (cache) return cache;
    try {
      const raw = sessionStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as T) : initial();
    } catch {
      cache = initial();
    }
    return cache;
  }

  function set(update: (state: T) => T) {
    cache = update(get());
    try {
      sessionStorage.setItem(key, JSON.stringify(cache));
    } catch {
      // Storage blocked or full: keep working in memory for this tab.
    }
    listeners.forEach((notify) => notify());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function useStore(): T | null {
    return useSyncExternalStore(subscribe, get, () => null);
  }

  return { get, set, useStore };
}
