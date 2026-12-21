"use client";

import { Sparkles } from "lucide-react";

export const suggestedPrompts = [
  "Make my portfolio more minimalist",
  "Switch to dark mode",
  "Use a blue and white color palette",
  "Reorganize my portfolio sections",
  "Make the projects section a list",
  "Improve the hero layout",
];

export default function EmptyState({ onPick }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-6" data-testid="empty-state">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-accent/15 text-accent">
        <Sparkles size={22} />
      </span>
      <h3 className="mt-3 text-center text-lg font-semibold">What would you like to change?</h3>
      <p className="mx-auto mt-1 max-w-[300px] text-center text-sm text-fg/60">
        Describe your site changes in plain language. You&apos;ll review every change before it&apos;s applied.
      </p>

      <ul className="mt-5 grid gap-2" aria-label="Suggested prompts">
        {suggestedPrompts.map((prompt, i) => (
          <li key={prompt}>
            <button
              type="button"
              data-testid={`suggestion-${i}`}
              onClick={() => onPick(prompt)}
              className="w-full rounded-xl border border-fg/10 bg-card px-3.5 py-2.5 text-left text-sm transition hover:border-accent hover:bg-accent/5"
            >
              {prompt}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
