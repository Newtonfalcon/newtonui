import { defaultPreferences } from "./defaults";
import { preferencesSchema } from "./schema";

const STORAGE_KEY = "newton-portfolio-ui-v1";

export function savePreferences(preferences) {
  if (typeof window === "undefined") return false;

  const result = preferencesSchema.safeParse(preferences);

  if (!result.success) {
    console.error("Invalid preferences:", result.error);
    return false;
  }

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(result.data)
    );

    return true;
  } catch (error) {
    console.error("Could not save preferences:", error);
    return false;
  }
}

export function loadPreferences() {
  if (typeof window === "undefined") {
    return defaultPreferences;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaultPreferences;

    const parsed = JSON.parse(saved);
    const result = preferencesSchema.safeParse(parsed);

    return result.success
      ? result.data
      : defaultPreferences;
  } catch (error) {
    console.error("Could not load preferences:", error);
    return defaultPreferences;
  }
}