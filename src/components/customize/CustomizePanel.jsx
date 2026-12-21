"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, LayoutGrid, Layers, Moon, Palette, RotateCcw, SlidersHorizontal, Sun, Type, X } from "lucide-react";
import { useCustomization } from "@/engine/useCustomization";
import { fontLabels } from "@/engine/options";
import { useOverlayStore } from "@/store/overlayStore";
import AppearanceTab from "./AppearanceTab";
import SectionsTab from "./SectionsTab";
import LayoutTab from "./LayoutTab";

const tabs = [
  { id: "appearance", label: "Appearance", Icon: Palette },
  { id: "sections", label: "Sections", Icon: Layers },
  { id: "layout", label: "Layout", Icon: LayoutGrid },
];

function Chip({ children }) {
  return (
    <li className="flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-fg/80">
      {children}
    </li>
  );
}

export default function CustomizePanel() {
  const { preferences, apply, reset } = useCustomization();
  const reduce = useReducedMotion();
  // open state is shared with the AI assistant so only one panel shows at a time
  const open = useOverlayStore((state) => state.open === "customize");
  const sheet = useOverlayStore((state) => state.sheet); // phone: bottom sheet instead of popover
  const anySheetOpen = useOverlayStore((state) => state.open !== null && state.sheet);
  const [tab, setTab] = useState("appearance");
  const [status, setStatus] = useState(null);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const flash = useRef(null);

  useEffect(() => () => clearTimeout(flash.current), []);

  const note = (text) => {
    setStatus(text);
    clearTimeout(flash.current);
    flash.current = setTimeout(() => setStatus(null), 1600);
  };
  // Every change goes through the store's validation; only accepted changes show "Saved".
  const run = (action, ...args) => {
    const ok = apply(action, ...args);
    if (ok) note("Saved");
    return ok;
  };
  const doReset = () => {
    reset();
    note("Reset to defaults");
  };

  const openPanel = () => useOverlayStore.getState().openPanel("customize");
  const closePanel = () => {
    useOverlayStore.getState().closePanel();
    toggleRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      useOverlayStore.getState().closePanel();
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const onTabKey = (e) => {
    const i = tabs.findIndex((t) => t.id === tab);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    const target = tabs[(next + tabs.length) % tabs.length].id;
    setTab(target);
    document.getElementById(`tab-${target}`)?.focus();
    e.preventDefault();
  };

  const sections = Object.values(preferences.sections);
  const visibleCount = sections.filter((s) => s.visible).length;
  const hidden = sheet ? { y: "100%" } : { opacity: 0, y: 14, scale: 0.97 };
  const shown = sheet ? { y: 0 } : { opacity: 1, y: 0, scale: 1 };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            ref={panelRef}
            id="customize-panel"
            role="dialog"
            aria-label="Customize your website"
            data-testid="customize-panel"
            tabIndex={-1}
            initial={hidden}
            animate={shown}
            exit={{ ...hidden, transition: reduce ? { duration: 0 } : { duration: 0.2, ease: "easeIn" } }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 34 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed inset-x-0 bottom-0 z-[56] flex max-h-[72vh] flex-col overflow-hidden rounded-t-3xl border border-fg/10 bg-page text-fg shadow-2xl shadow-black/30 outline-none md:inset-x-auto md:bottom-20 md:right-4 md:max-h-[min(78vh,720px)] md:w-[400px] md:rounded-3xl"
          >
            <header className="border-b border-fg/10 px-5 pb-3 pt-3">
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-fg/20 md:hidden" aria-hidden="true" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold leading-tight">Customize</h2>
                  <p className="text-xs text-fg/55">Changes appear on your site instantly.</p>
                </div>
                <button type="button" aria-label="Close customize panel" data-testid="customize-close" onClick={closePanel} className="grid size-8 place-items-center rounded-full text-fg/60 hover:bg-surface hover:text-fg">
                  <X size={18} />
                </button>
              </div>

              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Active settings" data-testid="summary">
                <Chip>
                  {preferences.theme === "dark" ? <Moon size={12} /> : <Sun size={12} />}
                  <span data-testid="summary-theme">{preferences.theme === "dark" ? "Dark" : "Light"}</span>
                </Chip>
                <Chip>
                  <span className="size-3 rounded-full border border-fg/15" style={{ background: preferences.accentColor }} />
                  <span data-testid="summary-accent" className="font-mono uppercase">{preferences.accentColor}</span>
                </Chip>
                <Chip>
                  <Type size={12} />
                  <span data-testid="summary-font">{fontLabels[preferences.fontFamily] ?? preferences.fontFamily}</span>
                </Chip>
                <Chip>
                  <Layers size={12} />
                  <span data-testid="summary-sections">{visibleCount}/{sections.length} sections</span>
                </Chip>
              </ul>

              <div role="tablist" aria-label="Customization categories" onKeyDown={onTabKey} className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
                {tabs.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    id={`tab-${id}`}
                    role="tab"
                    type="button"
                    aria-selected={tab === id}
                    aria-controls={`tabpanel-${id}`}
                    tabIndex={tab === id ? 0 : -1}
                    data-testid={`tab-${id}`}
                    onClick={() => setTab(id)}
                    className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-medium transition ${
                      tab === id ? "bg-accent text-accent-fg shadow-sm" : "text-fg/65 hover:text-fg"
                    }`}
                  >
                    <Icon size={13} /> {label}
                  </button>
                ))}
              </div>
            </header>

            <div id={`tabpanel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              {tab === "appearance" && <AppearanceTab preferences={preferences} run={run} />}
              {tab === "sections" && <SectionsTab preferences={preferences} run={run} />}
              {tab === "layout" && <LayoutTab preferences={preferences} run={run} />}
            </div>

            <footer className="flex items-center justify-between gap-3 border-t border-fg/10 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
              <p role="status" data-testid="save-status" className="flex items-center gap-1.5 text-xs text-fg/55">
                {status ? (
                  <>
                    <Check size={13} className="text-accent" /> {status}
                  </>
                ) : (
                  "Saved automatically"
                )}
              </p>
              <button type="button" data-testid="reset" onClick={doReset} className="flex items-center gap-1.5 rounded-full border border-fg/15 px-3.5 py-2 text-xs font-medium hover:bg-surface">
                <RotateCcw size={13} /> Reset
              </button>
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        ref={toggleRef}
        type="button"
        aria-label={open ? "Close customize panel" : "Open customize panel"}
        aria-expanded={open}
        aria-controls="customize-panel"
        data-testid="customize-toggle"
        onClick={open ? closePanel : openPanel}
        className={`fixed bottom-4 right-4 z-[55] grid size-12 place-items-center rounded-full bg-accent text-accent-fg shadow-lg shadow-black/25 transition hover:scale-105 ${anySheetOpen ? "hidden" : ""}`}
      >
        {open ? <X size={20} /> : <SlidersHorizontal size={20} />}
      </button>
    </>
  );
}