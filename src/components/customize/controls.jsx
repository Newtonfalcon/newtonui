"use client";

import { Check } from "lucide-react";

export function Group({ title, hint, children }) {
  return (
    <section className="mb-6 last:mb-0">
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-fg/60">{title}</h3>
        {hint && <p className="text-[11px] text-fg/45">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

/** Card-style single choice. Options: { value, label, hint, preview, style } */
export function Choice({ name, label, value, onChange, options, columns = 2 }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            data-testid={`${name}-${o.value}`}
            onClick={() => onChange(o.value)}
            className={`relative flex flex-col items-start gap-2 rounded-2xl border p-2.5 text-left transition ${
              selected ? "border-accent bg-accent/10" : "border-fg/10 hover:border-fg/30"
            }`}
          >
            {o.preview}
            <span className="w-full">
              <span className="block text-sm font-medium leading-tight" style={o.style}>{o.label}</span>
              {o.hint && <span className="block text-[11px] text-fg/50">{o.hint}</span>}
            </span>
            {selected && (
              <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-accent text-accent-fg">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ checked, onChange, label, testId }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-testid={testId}
      onClick={onChange}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${checked ? "bg-accent" : "bg-fg/20"}`}
    >
      <span
        className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? "left-[1.125rem]" : "left-0.5"}`}
      />
    </button>
  );
}
