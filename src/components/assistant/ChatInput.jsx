"use client";

import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import { MAX_USER_INPUT } from "@/assistant/responseSchema";

export default function ChatInput({ value, onChange, onSend, busy, autoFocus }) {
  const inputRef = useRef(null);
  const canSend = value.trim().length > 0 && !busy;

  // grow with content, up to ~5 lines
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [value]);

  const submit = () => {
    if (canSend) onSend(value);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="border-t border-fg/10 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3"
    >
      <div className="flex items-end gap-2 rounded-2xl border border-fg/15 bg-card py-1.5 pl-3.5 pr-1.5 focus-within:border-accent">
        <label htmlFor="assistant-input" className="sr-only">Describe the change you want</label>
        <textarea
          id="assistant-input"
          ref={inputRef}
          data-testid="assistant-input"
          rows={1}
          autoFocus={autoFocus}
          value={value}
          maxLength={MAX_USER_INPUT}
          placeholder="Describe a change…"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          className="max-h-[132px] min-h-9 flex-1 resize-none bg-transparent py-1.5 text-[16px] leading-6 outline-none focus-visible:outline-none placeholder:text-fg/40 md:text-sm"
        />
        <button
          type="submit"
          aria-label="Send message"
          data-testid="assistant-send"
          disabled={!canSend}
          className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-fg transition enabled:hover:scale-105 disabled:opacity-35"
        >
          <ArrowUp size={18} strokeWidth={2.5} />
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-fg/45">
        Enter to send · Shift+Enter for a new line · Responses are simulated
      </p>
    </form>
  );
}
