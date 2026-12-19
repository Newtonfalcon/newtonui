"use client";

import { useUIStore } from "./store";

/**
 * Thin bridge between UI and the existing Zustand store. `apply` runs one of
 * the pure actions on the freshest preferences and sends the result through
 * the store's updatePreferences, which validates with Zod, rejects bad values
 * (returns false) and persists to localStorage.
 */
export function useCustomization() {
  const preferences = useUIStore((state) => state.preferences);
  const updatePreferences = useUIStore((state) => state.updatePreferences);
  const resetPreferences = useUIStore((state) => state.resetPreferences);

  const apply = (action, ...args) =>
    updatePreferences(action(useUIStore.getState().preferences, ...args));

  return { preferences, apply, reset: resetPreferences };
}
