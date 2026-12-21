"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { RotateCcw, Sparkles, TriangleAlert } from "lucide-react";
import ProposalCard from "./ProposalCard";

function Thinking() {
  return (
    <div className="flex items-start gap-2" data-testid="thinking" role="status">
      <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"><Sparkles size={13} /></span>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-surface px-4 py-3">
        <span className="sr-only">The assistant is thinking</span>
        {[0, 150, 300].map((d) => (
          <span key={d} aria-hidden="true" className="size-1.5 animate-bounce rounded-full bg-fg/50 motion-reduce:animate-none" style={{ animationDelay: `${d}ms` }} />
        ))}
      </div>
    </div>
  );
}

function Bubble({ message, onRetry, busy }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end" data-testid="msg-user">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-3.5 py-2.5 text-sm leading-relaxed text-accent-fg">
          {message.text}
        </p>
      </div>
    );
  }

  const isError = message.kind === "error";
  return (
    <div className="flex items-start gap-2" data-testid={isError ? "msg-error" : "msg-assistant"}>
      <span className={`mt-1 grid size-6 shrink-0 place-items-center rounded-full ${isError ? "bg-red-500/15 text-red-500" : "bg-accent/15 text-accent"}`}>
        {isError ? <TriangleAlert size={13} /> : <Sparkles size={13} />}
      </span>
      <div className="min-w-0 max-w-[88%]">
        <p
          role={isError ? "alert" : undefined}
          className={`whitespace-pre-wrap break-words rounded-2xl rounded-tl-md px-3.5 py-2.5 text-sm leading-relaxed ${isError ? "bg-red-500/10 text-fg" : "bg-surface"}`}
        >
          {message.text}
        </p>
        {message.simulated && (
          <span className="mt-1 inline-block rounded-full bg-fg/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-fg/60" data-testid="simulated-tag">
            Simulated reply
          </span>
        )}
        {isError && (
          <button type="button" data-testid="retry" disabled={busy} onClick={() => onRetry(message.retryText)} className="ml-2 inline-flex items-center gap-1 rounded-full border border-fg/15 px-2.5 py-1 text-xs font-medium hover:bg-surface disabled:opacity-40">
            <RotateCcw size={11} /> Try again
          </button>
        )}
        {message.proposal && <ProposalCard messageId={message.id} proposal={message.proposal} />}
      </div>
    </div>
  );
}

export default function MessageList({ messages, thinking, onRetry }) {
  const listRef = useRef(null);
  const reduce = useReducedMotion();

  // keep the latest message in view
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, thinking, reduce]);

  return (
    <div
      ref={listRef}
      role="log"
      aria-live="polite"
      aria-label="Conversation"
      data-testid="message-list"
      className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
    >
      {messages.map((m) => (
        <Bubble key={m.id} message={m} onRetry={onRetry} busy={thinking} />
      ))}
      {thinking && <Thinking />}
    </div>
  );
}
