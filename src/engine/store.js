import { create } from "zustand";
import { defaultPreferences } from "./defaults";
import { preferencesSchema } from "./schema";
import { savePreferences } from "./storage";

export const useUIStore = create((set) => ({
  preferences: defaultPreferences,
  hydrated: false,

  hydrate: (savedPreferences) => {
    const result = preferencesSchema.safeParse(savedPreferences);

    set({
      preferences: result.success
        ? result.data
        : defaultPreferences,
      hydrated: true,
    });
  },

  updatePreferences: (nextPreferences) => {
    const result = preferencesSchema.safeParse(nextPreferences);

    if (!result.success) {
      console.error("Rejected UI preferences:", result.error.flatten());
      return false;
    }

    set({ preferences: result.data });
    savePreferences(result.data);

    return true;
  },

  resetPreferences: () => {
    set({ preferences: defaultPreferences });
    savePreferences(defaultPreferences);
  },
}));