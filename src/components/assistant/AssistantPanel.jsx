"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles, SquarePen, X } from "lucide-react";
import { useChatStore } from "@/assistant/chatStore";
import { providerInfo } from "@/assistant/service";
import { useOverlayStore } from "@/store/overlayStore";
import ChatInput from "./ChatInput";
import EmptyState from "./EmptyState";
import MessageList from "./MessageList";

export default function AssistantPanel() {
  const reduce = useReducedMotion();
  const open = useOverlayStore((s) => s.open === "assistant");
  const sheet = useOverlayStore((s) => s.sheet);
  const anySheetOpen = useOverlayStore((s) => s.open !== null && s.sheet);

  const messages = useChatStore((s) => s.messages);
  const status = useChatStore((s) => s.status);
  const draft = useChatStore((s) => s.draft);
  const setDraft = useChatStore((s) => s.setDraft);
  const send = useChatStore((s) => s.send);
  const newConversation = useChatStore((s) => s.newConversation);

  const toggleRef = useRef(null);
  const thinking = status === "thinking";

  const openPanel = () => useOverlayStore.getState().openPanel("assistant");
  const closePanel = () => {
    useOverlayStore.getState().closePanel();
    toggleRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      useOverlayStore.getState().closePanel();
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const submit = (text) => {
    setDraft("");
    send(text);
  };

  const hidden = sheet ? { y: "100%" } : { opacity: 0, y: 14, scale: 0.97 };
  const shown = sheet ? { y: 0 } : { opacity: 1, y: 0, scale: 1 };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            id="assistant-panel"
            role="dialog"
            aria-label="AI website assistant"
            data-testid="assistant-panel"
            initial={hidden}
            animate={shown}
            exit={{ ...hidden, transition: reduce ? { duration: 0 } : { duration: 0.2, ease: "easeIn" } }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 34 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed inset-x-0 bottom-0 z-[56] flex h-[82dvh] flex-col overflow-hidden rounded-t-3xl border border-fg/10 bg-page text-fg shadow-2xl shadow-black/30 md:inset-x-auto md:bottom-20 md:right-4 md:h-[min(78vh,700px)] md:w-[420px] md:rounded-3xl"
          >
            <header className="border-b border-fg/10 px-4 pb-3 pt-3">
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-fg/20 md:hidden" aria-hidden="true" />
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-fg"><Sparkles size={18} /></span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold leading-tight">AI Assistant</h2>
                  <p data-testid="mock-banner" className="truncate text-[11px] text-fg/55">
                    {providerInfo.simulated ? "Mock mode · simulated replies" : providerInfo.label}
                  </p>
                </div>
                <button type="button" aria-label="Start a new conversation" title="New conversation" data-testid="new-chat" onClick={newConversation} disabled={messages.length === 0 && !thinking} className="grid size-9 place-items-center rounded-full text-fg/65 hover:bg-surface hover:text-fg disabled:opacity-30">
                  <SquarePen size={17} />
                </button>
                <button type="button" aria-label="Close AI assistant" data-testid="assistant-close" onClick={closePanel} className="grid size-9 place-items-center rounded-full text-fg/65 hover:bg-surface hover:text-fg">
                  <X size={18} />
                </button>
              </div>
            </header>

            {messages.length === 0 && !thinking ? (
              <EmptyState onPick={submit} />
            ) : (
              <MessageList messages={messages} thinking={thinking} onRetry={submit} />
            )}

            <ChatInput value={draft} onChange={setDraft} onSend={submit} busy={thinking} autoFocus={!sheet} />
          </motion.section>
        )}
      </AnimatePresence>

      <button
        ref={toggleRef}
        type="button"
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={open}
        aria-controls="assistant-panel"
        data-testid="assistant-toggle"
        onClick={open ? closePanel : openPanel}
        className={`fixed bottom-4 right-[4.75rem] z-[55] grid size-12 place-items-center rounded-full border border-fg/10 bg-card text-accent shadow-lg shadow-black/20 transition hover:scale-105 ${anySheetOpen ? "hidden" : ""}`}
      >
        {open ? <X size={20} /> : <Sparkles size={20} />}
      </button>
    </>
  );
}
