"use client";

import { ArrowRight, Check, TriangleAlert, Undo2 } from "lucide-react";
import { useChatStore } from "@/assistant/chatStore";

function Value({ children, swatch }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {swatch && <span className="size-3 rounded-full border border-fg/15" style={{ background: swatch }} aria-hidden="true" />}
      {children}
    </span>
  );
}

const statusText = {
  applied: "Applied to your site",
  rejected: "Rejected. Nothing was changed.",
  undone: "Undone. Your previous settings are back.",
};

export default function ProposalCard({ messageId, proposal }) {
  const approve = useChatStore((s) => s.approve);
  const reject = useChatStore((s) => s.reject);
  const undo = useChatStore((s) => s.undo);
  const { items, status, error } = proposal;
  const pending = status === "pending";

  return (
    <div
      role="group"
      aria-label="Proposed changes"
      data-testid="proposal"
      data-status={status}
      className="mt-2 rounded-2xl border border-fg/10 bg-card p-3"
    >
      <p className="text-[11px] font-semibold uppercase tracking-wide text-fg/55">
        Proposed changes · {items.length}
      </p>

      <ul className="mt-2 space-y-1.5" data-testid="proposal-items">
        {items.map((item) => (
          <li key={item.key} className="flex items-start justify-between gap-3 text-[13px] leading-snug">
            <span className="text-fg/65">{item.label}</span>
            <span className="flex flex-wrap items-center justify-end gap-1.5 text-right font-medium">
              <Value swatch={item.swatches?.[0]}>{item.from}</Value>
              <ArrowRight size={12} className="shrink-0 text-fg/40" aria-hidden="true" />
              <Value swatch={item.swatches?.[1]}>{item.to}</Value>
            </span>
          </li>
        ))}
      </ul>

      {pending && (
        <>
          <p className="mt-2.5 text-[11px] text-fg/50">Nothing changes on your site until you apply this.</p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              data-testid="apply"
              onClick={() => approve(messageId)}
              className="flex-1 rounded-full bg-accent px-3 py-2 text-xs font-semibold text-accent-fg transition hover:brightness-110"
            >
              Apply changes
            </button>
            <button
              type="button"
              data-testid="reject"
              onClick={() => reject(messageId)}
              className="flex-1 rounded-full border border-fg/15 px-3 py-2 text-xs font-semibold hover:bg-surface"
            >
              Reject
            </button>
          </div>
        </>
      )}

      {!pending && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs" role="status" data-testid="proposal-status">
          {status === "failed" ? (
            <span className="flex items-center gap-1.5 text-red-500"><TriangleAlert size={13} /> {error}</span>
          ) : (
            <span className="flex items-center gap-1.5 text-fg/65">
              {status === "applied" && <Check size={13} className="text-accent" />}
              {statusText[status]}
            </span>
          )}
          {status === "applied" && (
            <button type="button" data-testid="undo" onClick={() => undo(messageId)} className="flex items-center gap-1 rounded-full border border-fg/15 px-2.5 py-1 font-medium hover:bg-surface">
              <Undo2 size={12} /> Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
