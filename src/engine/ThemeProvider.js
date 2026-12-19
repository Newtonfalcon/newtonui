"use client";

import { useEffect } from "react";
import { useUIStore } from "./store";
import { loadPreferences } from "./storage";
import { applyTheme, themeAllowed } from "./theme";

export default function ThemeProvider({ children }) {
  const preferences = useUIStore((state) => state.preferences);
  const hydrated = useUIStore((state) => state.hydrated);
  const hydrate = useUIStore((state) => state.hydrate);

  // Load saved preferences once in the browser.
  useEffect(() => {
    hydrate(loadPreferences());
  }, [hydrate]);

  // Apply theme variables. Wait for hydration so the defaults never overwrite
  // what the pre-paint script already applied from storage.
  useEffect(() => {
    if (!hydrated) return;
    applyTheme(preferences, themeAllowed);
    // lets CSS reveal content that was held back until saved prefs were applied
    document.documentElement.dataset.ready = "1";
  }, [preferences, hydrated]);

  return children;
}