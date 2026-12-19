import { defaultPreferences } from "./defaults";
import { preferencesSchema } from "./schema";

import { STORAGE_KEY } from "./theme";
import { sectionIds } from "./sections";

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

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Upgrades configs saved before section preferences existed, and fills any
 * known section that is missing. Other fields are left untouched so theme,
 * accent, font and layout survive. Unknown ids / bad values are NOT repaired:
 * strict validation still rejects them.
 */
export function migratePreferences(saved) {
  if (!isPlainObject(saved)) return saved;

  if (saved.sections === undefined) {
    return { ...saved, sections: defaultPreferences.sections };
  }

  if (isPlainObject(saved.sections)) {
    const sections = { ...saved.sections };
    for (const id of sectionIds) {
      if (!(id in sections)) sections[id] = defaultPreferences.sections[id];
    }
    return { ...saved, sections };
  }

  return saved;
}

export function loadPreferences() {
  if (typeof window === "undefined") {
    return defaultPreferences;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaultPreferences;

    const parsed = migratePreferences(JSON.parse(saved));
    const result = preferencesSchema.safeParse(parsed);

    return result.success
      ? result.data
      : defaultPreferences;
  } catch (error) {
    console.error("Could not load preferences:", error);
    return defaultPreferences;
  }
}