"use client";

import { useEffect, useState } from "react";
import { Moon, RotateCcw, Settings2, Sun, X } from "lucide-react";
import { useUIStore } from "@/engine/store";

const swatches = ["#7C3AED", "#2563EB", "#059669", "#EA580C", "#DB2777", "#FACC15"];
const fonts = [
  ["inter", "Inter"],
  ["roboto", "Roboto"],
  ["poppins", "Poppins"],
  ["system", "System"],
];

const seg = (on) =>
  `rounded-full px-3 py-2 text-sm font-medium transition ${
    on ? "bg-accent text-accent-fg" : "bg-surface text-fg/70 hover:text-fg"
  }`;

export default function CustomizePanel() {
  const [open, setOpen] = useState(false);
  const preferences = useUIStore((s) => s.preferences);
  const updatePreferences = useUIStore((s) => s.updatePreferences);
  const resetPreferences = useUIStore((s) => s.resetPreferences);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const set = (patch) => updatePreferences({ ...preferences, ...patch });
  const accent = preferences.accentColor.toLowerCase();

  return (
    <div className="fixed bottom-4 right-4 z-[55] flex flex-col items-end gap-3">
      {open && (
        <section
          id="customize-panel"
          role="dialog"
          aria-label="Customize appearance"
          data-testid="customize-panel"
          className="w-[min(92vw,320px)] rounded-3xl border border-fg/10 bg-card p-5 text-fg shadow-2xl shadow-black/25"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Customize</h2>
            <button aria-label="Close customize panel" onClick={() => setOpen(false)} className="text-fg/60 hover:text-fg">
              <X size={18} />
            </button>
          </div>

          <p className="mb-2 text-xs text-fg/60">Theme</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              aria-pressed={preferences.theme === "light"}
              data-testid="theme-light"
              onClick={() => set({ theme: "light" })}
              className={`${seg(preferences.theme === "light")} flex items-center justify-center gap-2`}
            >
              <Sun size={15} /> Light
            </button>
            <button
              aria-pressed={preferences.theme === "dark"}
              data-testid="theme-dark"
              onClick={() => set({ theme: "dark" })}
              className={`${seg(preferences.theme === "dark")} flex items-center justify-center gap-2`}
            >
              <Moon size={15} /> Dark
            </button>
          </div>

          <p className="mb-2 mt-5 text-xs text-fg/60">Accent color</p>
          <div className="flex flex-wrap items-center gap-2">
            {swatches.map((c) => (
              <button
                key={c}
                aria-label={`Accent ${c}`}
                aria-pressed={accent === c.toLowerCase()}
                onClick={() => set({ accentColor: c })}
                style={{ background: c }}
                className={`size-8 rounded-full ring-offset-2 ring-offset-card transition ${
                  accent === c.toLowerCase() ? "ring-2 ring-fg" : "hover:scale-110"
                }`}
              />
            ))}
            <input
              type="color"
              aria-label="Custom accent color"
              data-testid="accent-input"
              value={accent}
              onChange={(e) => set({ accentColor: e.target.value })}
              className="size-8 cursor-pointer rounded-full border-0 bg-transparent p-0"
            />
          </div>

          <p className="mb-2 mt-5 text-xs text-fg/60">Font</p>
          <div className="grid grid-cols-2 gap-2">
            {fonts.map(([id, label]) => (
              <button key={id} aria-pressed={preferences.fontFamily === id} onClick={() => set({ fontFamily: id })} className={seg(preferences.fontFamily === id)}>
                {label}
              </button>
            ))}
          </div>

          <button
            data-testid="reset"
            onClick={resetPreferences}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-fg/15 px-4 py-2.5 text-sm font-medium hover:bg-surface"
          >
            <RotateCcw size={15} /> Reset to defaults
          </button>
        </section>
      )}

      <button
        aria-label="Customize appearance"
        aria-expanded={open}
        aria-controls="customize-panel"
        data-testid="customize-toggle"
        onClick={() => setOpen((o) => !o)}
        className="grid size-12 place-items-center rounded-full bg-accent text-accent-fg shadow-lg shadow-black/25 transition hover:scale-105"
      >
        <Settings2 size={20} />
      </button>
    </div>
  );
}