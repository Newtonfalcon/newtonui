"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, Pause, Play, X } from "lucide-react";
import { profile } from "@/data/profile";
import { useUIStore } from "@/engine/store";

// `section` ties a link to a portfolio section id, so links to hidden sections disappear.
const allLinks = [
  { href: "#top", label: "Home" },
  { href: "#services", label: "Services", section: "services" },
  { href: "#work", label: "Work", section: "projects" },
  { href: "#skills", label: "Skills", section: "skills" },
  { href: "#contact", label: "Contact", section: "contact" },
];

function useNavLinks() {
  const sections = useUIStore((state) => state.preferences.sections);
  return allLinks.filter((l) => !l.section || sections[l.section]?.visible);
}

function useClock(withSeconds) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
          ...(withSeconds ? { second: "2-digit" } : {}),
        })
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [withSeconds]);
  return time;
}

function Equalizer({ playing }) {
  return (
    <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
      {[0, 0.2, 0.4, 0.1].map((d, i) => (
        <span
          key={i}
          className="eq-bar h-full w-[3px] rounded-full bg-accent"
          style={{ animationDelay: `${d}s`, animationPlayState: playing ? "running" : "paused" }}
        />
      ))}
    </span>
  );
}

/* Desktop: classic bar with a live clock */
function DesktopBar() {
  const time = useClock(true);
  const links = useNavLinks();
  const contactVisible = useUIStore((state) => state.preferences.sections.contact.visible);
  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 z-40 hidden border-b border-dashed border-fg/15 bg-page/85 backdrop-blur-xl md:block"
    >
      <div className="mx-auto grid h-16 max-w-[var(--content-max)] grid-cols-3 items-center px-10 text-xs font-medium uppercase">
        <a href="#top" className="flex items-center gap-2 text-sm font-semibold">
          <span className="size-3 rounded-full bg-fg" /> Newton
        </a>
        <ul className="flex justify-center gap-8">
          {links.filter((l) => l.section !== "contact").map((l) => (
            <li key={l.href}>
              <a href={l.href} className="text-fg/50 transition hover:text-fg">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-end gap-6">
          <span className="tabular-nums text-fg/50" suppressHydrationWarning>
            {time}
          </span>
          <a href={contactVisible ? "#contact" : `mailto:${profile.email}`} className="hover:text-accent">Contact me</a>
        </div>
      </div>
    </nav>
  );
}

/* Side navigation: a fixed rail on tablet and desktop (phones always use the island) */
function SideRail() {
  const time = useClock(true);
  const links = useNavLinks();
  const contactVisible = useUIStore((state) => state.preferences.sections.contact.visible);
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-y-0 left-0 z-40 hidden w-48 flex-col justify-between border-r border-fg/10 bg-page px-5 py-7 text-sm md:flex"
    >
      <a href="#top" className="flex items-center gap-2 px-3 font-semibold">
        <span className="size-3 rounded-full bg-fg" /> Newton
      </a>
      <ul className="flex flex-col gap-1">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className="block rounded-full px-3 py-2 text-fg/60 transition hover:bg-surface hover:text-fg">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <div className="space-y-3 px-3 text-xs">
        <span className="block tabular-nums text-fg/50" suppressHydrationWarning>{time}</span>
        <a
          href={contactVisible ? "#contact" : `mailto:${profile.email}`}
          className="inline-flex rounded-full bg-accent px-4 py-2 font-medium text-accent-fg"
        >
          Contact me
        </a>
      </div>
    </nav>
  );
}

/* Mobile: long-press glass picker, a compact card under the island. Only the
   first item is fully visible, the second is dimmed to 50%, the rest fade in
   as the list is scrolled. */
const ROW = 64;

function Picker({ onClose }) {
  const links = useNavLinks();
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <button
        aria-label="Close quick menu"
        onClick={onClose}
        className="fixed inset-0 z-[59] cursor-default md:hidden"
      />
      <div className="pointer-events-none fixed inset-x-0 top-[68px] z-[60] flex justify-center px-3 md:hidden">
        <motion.div
          role="dialog"
          aria-label="Quick menu"
          initial={{ opacity: 0, scale: 0.92, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: -10 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          style={{ transformOrigin: "top center" }}
          className="pointer-events-auto w-full max-w-[300px] rounded-[28px] border border-white/15 bg-black/45 shadow-2xl shadow-black/30 backdrop-blur-2xl backdrop-saturate-150"
        >
          <div
            className="no-scrollbar h-32 snap-y snap-mandatory overflow-y-auto overscroll-contain px-6 pt-1"
            onScroll={(e) => setOffset(e.currentTarget.scrollTop / ROW)}
          >
            {links.map((l, i) => {
              const d = i - offset;
              const o = d < 0 ? Math.max(0, 1 + d) : Math.max(0, 1 - d * 0.5);
              const hidden = o < 0.2;
              return (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={onClose}
                  tabIndex={hidden ? -1 : 0}
                  className="flex h-16 snap-start items-center justify-between text-3xl font-semibold tracking-tight text-white"
                  style={{
                    opacity: o,
                    transform: `scale(${0.94 + 0.06 * o})`,
                    transformOrigin: "left center",
                    pointerEvents: hidden ? "none" : "auto",
                  }}
                >
                  {l.label}
                  <ArrowUpRight size={22} className="text-white/50" />
                </a>
              );
            })}
            <div className="h-16 snap-start" aria-hidden="true" />
          </div>
          <p className="px-6 pb-3.5 pt-1 text-[11px] text-white/50">Scroll to browse, tap to go</p>
        </motion.div>
      </div>
    </>
  );
}

/* Mobile: dynamic-island pill.
   idle (time + track) -> tap: expanded (hamburger) -> tap hamburger: full menu.
   Long-press on the idle pill opens the glass picker. */
function Island() {
  const links = useNavLinks();
  const [mode, setMode] = useState("idle"); // idle | expanded | menu
  const [picker, setPicker] = useState(false);
  const [playing, setPlaying] = useState(true);
  const time = useClock(false);
  const timer = useRef(null);
  const longPressed = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (mode === "idle") return;
    const onKey = (e) => e.key === "Escape" && setMode("idle");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  const startPress = () => {
    longPressed.current = false;
    timer.current = setTimeout(() => {
      longPressed.current = true;
      setPicker(true);
    }, 450);
  };
  const endPress = () => clearTimeout(timer.current);
  const onTap = () => {
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }
    setMode("expanded");
  };

  const idle = mode === "idle";

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 md:hidden">
        {!idle && (
          <button
            aria-label="Collapse"
            className="pointer-events-auto fixed inset-0 -z-10 bg-black/40 backdrop-blur-sm"
            onClick={() => setMode("idle")}
          />
        )}
        <motion.nav
          aria-label="Primary"
          initial={false}
          animate={{ height: idle ? 48 : "auto", maxWidth: idle ? 236 : 360, borderRadius: mode === "menu" ? 32 : 24 }}
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
          className="pointer-events-auto relative w-full overflow-hidden bg-black text-white shadow-2xl shadow-black/30"
        >
          <div className="flex h-12 items-center justify-between gap-3 px-4">
            <span className="text-sm font-medium tabular-nums" suppressHydrationWarning>
              {time || "\u00A0"}
            </span>
            <span className="flex min-w-0 items-center gap-2 text-xs text-white/70">
              <span className="truncate">Focus Mode</span>
              <Equalizer playing={playing} />
            </span>
          </div>

          {idle && (
            <button
              aria-label="Open navigation controls. Press and hold for quick menu."
              aria-expanded="false"
              onPointerDown={startPress}
              onPointerUp={endPress}
              onPointerLeave={endPress}
              onPointerCancel={endPress}
              onClick={onTap}
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-10 select-none [-webkit-touch-callout:none]"
            />
          )}

          <AnimatePresence initial={false}>
            {!idle && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.05 }}
              >
                <div className="flex gap-2 px-2 pb-2">
                  <button
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pause" : "Play"}
                    aria-pressed={playing}
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                  >
                    {playing ? <Pause size={18} /> : <Play size={18} />}
                  </button>
                  <button
                    onClick={() => setMode((m) => (m === "menu" ? "expanded" : "menu"))}
                    aria-expanded={mode === "menu"}
                    aria-label={mode === "menu" ? "Close menu" : "Open menu"}
                    className="flex h-12 flex-1 items-center justify-between rounded-full bg-white/10 px-5 text-sm font-medium hover:bg-white/20"
                  >
                    {mode === "menu" ? "Close" : "Menu"}
                    {mode === "menu" ? <X size={18} /> : <Menu size={18} />}
                  </button>
                </div>

                {mode === "menu" && (
                  <div className="px-5 pb-5 pt-1">
                    <ul className="divide-y divide-white/10">
                      {links.map((l) => (
                        <li key={l.href}>
                          <a
                            href={l.href}
                            onClick={() => setMode("idle")}
                            className="flex items-center justify-between py-3.5 text-2xl font-medium tracking-tight"
                          >
                            {l.label}
                            <ArrowUpRight size={20} className="text-white/40" />
                          </a>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={`mailto:${profile.email}`}
                      className="mt-4 block rounded-full bg-accent px-5 py-3.5 text-center text-accent-fg text-sm font-medium"
                    >
                      {profile.email}
                    </a>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.nav>
      </div>

      <AnimatePresence>{picker && <Picker onClose={() => setPicker(false)} />}</AnimatePresence>
    </>
  );
}

export default function Navbar() {
  const navigation = useUIStore((state) => state.preferences.layout.navigation);
  return (
    <>
      <Island />
      {navigation === "side" ? <SideRail /> : <DesktopBar />}
    </>
  );
}