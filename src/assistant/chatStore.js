import { create } from "zustand";
import { useUIStore } from "@/engine/store";
import { evaluateProposal, isProposalStale } from "@/engine/proposals";
import { AssistantError, providerInfo, requestCustomization } from "./service";
import { MAX_USER_INPUT } from "./responseSchema";

/*
 * Chat state only: messages, status and drafts. It never edits preferences
 * directly. A proposal is applied solely by approve(), which re-validates it
 * and then calls the existing store's updatePreferences (Zod again).
 *
 * POLICY: every proposal needs the user's approval, whatever the provider's
 * `requiresApproval` says. The flag is kept in the contract for later.
 */

let counter = 0;
const newId = () => `m${Date.now().toString(36)}${(counter++).toString(36)}`;

const patchProposal = (messages, id, patch) =>
  messages.map((m) => (m.id === id && m.proposal ? { ...m, proposal: { ...m.proposal, ...patch } } : m));

export const useChatStore = create((set, get) => ({
  messages: [],
  status: "idle", // "idle" | "thinking"
  draft: "",
  conversationId: 0,

  setDraft: (draft) => set({ draft }),

  newConversation: () =>
    set((s) => ({ messages: [], status: "idle", draft: "", conversationId: s.conversationId + 1 })),

  send: async (rawText) => {
    const text = rawText.trim().slice(0, MAX_USER_INPUT);
    if (!text || get().status === "thinking") return;

    const conversationId = get().conversationId;
    const history = get().messages
      .filter((m) => m.kind !== "error")
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    set((s) => ({
      messages: [...s.messages, { id: newId(), role: "user", text }],
      status: "thinking",
    }));

    const reply = (message) => {
      // ignore answers that arrive after "New conversation"
      if (get().conversationId !== conversationId) return;
      set((s) => ({ messages: [...s.messages, message], status: "idle" }));
    };

    try {
      const preferences = useUIStore.getState().preferences;
      const response = await requestCustomization({ message: text, history, preferences });

      let proposal = null;
      if (Object.keys(response.changes).length > 0) {
        const result = evaluateProposal(preferences, response.changes);
        if (!result.ok) throw new AssistantError("invalid", `${result.error} Nothing was changed.`);
        if (result.items.length > 0) {
          proposal = { changes: response.changes, items: result.items, status: "pending", error: null, before: null, base: preferences };
        }
      }

      reply({ id: newId(), role: "assistant", source: providerInfo.id, simulated: providerInfo.simulated, text: response.message, proposal });
    } catch (error) {
      reply({
        id: newId(), role: "assistant", kind: "error", source: providerInfo.id, simulated: providerInfo.simulated,
        text: error instanceof AssistantError ? error.message : "Something went wrong. Please try again.",
        retryText: text,
      });
    }
  },

  approve: (id) => {
    const message = get().messages.find((m) => m.id === id);
    if (!message?.proposal || message.proposal.status !== "pending") return;

    const ui = useUIStore.getState();

    // a proposal must never overwrite something the visitor changed after it was made
    if (isProposalStale(message.proposal.base, ui.preferences, message.proposal.changes)) {
      set((s) => ({ messages: patchProposal(s.messages, id, { status: "failed", error: "Your settings changed since this was suggested, so nothing was applied. Ask again to get an up-to-date suggestion." }) }));
      return;
    }

    // re-validate against the configuration as it is *now*
    const result = evaluateProposal(ui.preferences, message.proposal.changes);

    if (!result.ok || !ui.updatePreferences(result.next)) {
      set((s) => ({ messages: patchProposal(s.messages, id, { status: "failed", error: "This change could not be applied, so nothing was changed." }) }));
      return;
    }
    set((s) => ({
      messages: patchProposal(s.messages, id, { status: "applied", before: ui.preferences, items: result.items.length ? result.items : message.proposal.items }),
    }));
  },

  reject: (id) => {
    const message = get().messages.find((m) => m.id === id);
    if (message?.proposal?.status !== "pending") return;
    set((s) => ({ messages: patchProposal(s.messages, id, { status: "rejected" }) }));
  },

  undo: (id) => {
    const message = get().messages.find((m) => m.id === id);
    if (message?.proposal?.status !== "applied" || !message.proposal.before) return;
    if (useUIStore.getState().updatePreferences(message.proposal.before)) {
      set((s) => ({ messages: patchProposal(s.messages, id, { status: "undone" }) }));
    }
  },
}));