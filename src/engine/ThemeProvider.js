"use client";

import { useEffect } from "react";
import { useUIStore } from "./store";
import { loadPreferences } from "./storage";

const fonts = {
  inter: "Inter, sans-serif",
  roboto: "Roboto, sans-serif",
  poppins: "Poppins, sans-serif",
  system: "system-ui, sans-serif",
};

export default function ThemeProvider({ children }) {
  const preferences = useUIStore(
    (state) => state.preferences
  );

  const hydrate = useUIStore((state) => state.hydrate);

  // Load saved preferences once in the browser.
  useEffect(() => {
    hydrate(loadPreferences());
  }, [hydrate]);

  // Apply global theme variables.
  useEffect(() => {
    const root = document.documentElement;

    root.dataset.theme = preferences.theme;

    root.style.setProperty(
      "--accent-color",
      preferences.accentColor
    );

    root.style.setProperty(
      "--app-font",
      fonts[preferences.fontFamily]
    );
  }, [preferences]);

  return children;
}