import { create } from "zustand";

/**
 * Which floating panel is open ("customize" | "assistant" | null), shared so
 * only one is open at a time. `sheet` records whether it opened as a phone
 * bottom sheet (set at open time, kept during the exit animation).
 */
export const useOverlayStore = create((set) => ({
  open: null,
  sheet: false,
  openPanel: (name) =>
    set({
      open: name,
      sheet: typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
    }),
  closePanel: () => set({ open: null }),
}));
