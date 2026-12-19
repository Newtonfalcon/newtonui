"use client";

import { useState } from "react";
import { Check, Moon, Sun } from "lucide-react";
import { setAccent, setFont, setTheme } from "@/engine/actions";
import { HEX_PATTERN, accentPresets, fontLabels, fontOptions, fontStack, themeOptions } from "@/engine/options";
import { Choice, Group } from "./controls";

const themeMeta = {
  light: { label: "Light", Icon: Sun, bg: "#ffffff", bar: "rgba(0,0,0,.14)" },
  dark: { label: "Dark", Icon: Moon, bg: "#121214", bar: "rgba(255,255,255,.2)" },
};

function ThemePreview({ bg, bar }) {
  return (
    <span className="flex h-14 w-full flex-col justify-center gap-1.5 rounded-xl border border-fg/10 px-3" style={{ background: bg }} aria-hidden="true">
      <span className="h-1.5 w-2/3 rounded-full" style={{ background: bar }} />
      <span className="h-1.5 w-1/2 rounded-full" style={{ background: bar }} />
      <span className="h-2 w-6 rounded-full bg-accent" />
    </span>
  );
}

const normalizeHex = (v) => {
  const t = v.trim();
  return t.startsWith("#") ? t : `#${t}`;
};

export default function AppearanceTab({ preferences, run }) {
  // `draft` holds what the user is typing; null means "show the applied value".
  const [draft, setDraft] = useState(null);
  const shown = draft ?? preferences.accentColor.toUpperCase();
  const invalid = draft !== null && !HEX_PATTERN.test(normalizeHex(draft));
  const active = preferences.accentColor.toLowerCase();

  const onHexChange = (e) => {
    const value = e.target.value;
    setDraft(value);
    const hex = normalizeHex(value);
    if (HEX_PATTERN.test(hex)) run(setAccent, hex);
  };

  return (
    <>
      <Group title="Theme" hint="Applies to the whole site">
        <Choice
          name="theme"
          label="Theme"
          value={preferences.theme}
          onChange={(v) => run(setTheme, v)}
          options={themeOptions.map((id) => {
            const m = themeMeta[id] ?? { label: id, bg: "#888", bar: "rgba(0,0,0,.2)" };
            return { value: id, label: m.label, preview: <ThemePreview bg={m.bg} bar={m.bar} /> };
          })}
        />
      </Group>

      <Group title="Accent color" hint="Buttons, links, highlights">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Accent presets">
          {accentPresets.map((c) => {
            const selected = active === c.value.toLowerCase();
            return (
              <button
                key={c.value}
                type="button"
                aria-label={`${c.name} ${c.value}`}
                aria-pressed={selected}
                data-testid={`accent-${c.value.slice(1).toLowerCase()}`}
                onClick={() => {
                  setDraft(null);
                  run(setAccent, c.value);
                }}
                style={{ background: c.value }}
                className={`grid size-9 place-items-center rounded-full ring-offset-2 ring-offset-page transition ${
                  selected ? "ring-2 ring-fg" : "hover:scale-110"
                }`}
              >
                {selected && <Check size={16} strokeWidth={3} color="#fff" />}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <label htmlFor="hex-input" className={`flex flex-1 cursor-text items-center gap-2 rounded-xl border px-3 py-1.5 ${invalid ? "border-red-500" : "border-fg/15 focus-within:border-accent"}`}>
            <span className="sr-only">Custom HEX color</span>
            <span className="size-4 rounded-full border border-fg/15" style={{ background: invalid ? "transparent" : preferences.accentColor }} />
            <input
              id="hex-input"
              data-testid="hex-input"
              value={shown}
              onChange={onHexChange}
              onBlur={() => setDraft(null)}
              maxLength={7}
              spellCheck={false}
              autoComplete="off"
              aria-invalid={invalid}
              aria-describedby={invalid ? "hex-error" : undefined}
              placeholder="#7C3AED"
              className="h-7 w-full bg-transparent font-mono text-sm uppercase outline-none"
            />
          </label>
          <input
            type="color"
            aria-label="Pick a custom accent color"
            data-testid="accent-input"
            value={active}
            onChange={(e) => {
              setDraft(null);
              run(setAccent, e.target.value);
            }}
            className="size-10 cursor-pointer rounded-xl border border-fg/15 bg-transparent p-1"
          />
        </div>
        {invalid && (
          <p id="hex-error" role="alert" data-testid="hex-error" className="mt-1.5 text-xs text-red-500">
            Enter a 6-digit HEX color, like #7C3AED.
          </p>
        )}
      </Group>

      <Group title="Typography">
        <Choice
          name="font"
          label="Font family"
          value={preferences.fontFamily}
          onChange={(v) => run(setFont, v)}
          options={fontOptions.map((id) => ({
            value: id,
            label: fontLabels[id] ?? id,
            hint: "The quick brown fox",
            style: { fontFamily: fontStack(id) },
          }))}
        />
      </Group>
    </>
  );
}
