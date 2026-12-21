import { z } from "zod";
import { preferencesSchema } from "./schema";
import { reorderSections } from "./actions";
import { sectionDefinitions, sectionIds, sortedSectionIds } from "./sections";
import { fontLabels, maxWidthLabels, navigationLabels, spacingLabels } from "./options";

/*
 * Configuration management for *proposed* changes (from the AI assistant now,
 * from anywhere later). Nothing here touches the store: it turns a partial
 * change set into a full, schema-validated configuration plus a human-readable
 * summary. The caller decides whether to apply the result.
 */

const { shape } = preferencesSchema;

/**
 * The only shape a proposal may take: a strict, partial copy of the
 * preferences schema. It can express UI preferences and nothing else, so a
 * proposal can never carry content, components, code or unknown keys.
 */
export const changesSchema = z
  .object({
    theme: shape.theme.optional(),
    accentColor: shape.accentColor.optional(),
    fontFamily: shape.fontFamily.optional(),
    layout: shape.layout.partial().optional(),
    sections: z
      .object(
        Object.fromEntries(
          sectionIds.map((id) => [id, shape.sections.shape[id].partial().optional()])
        )
      )
      .strict()
      .optional(),
  })
  .strict();

const definedOnly = (object) =>
  Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined));

/** Pure merge of a (validated) change set into a configuration. */
export function mergeChanges(preferences, changes) {
  const next = { ...preferences };

  for (const key of ["theme", "accentColor", "fontFamily"]) {
    if (changes[key] !== undefined) next[key] = changes[key];
  }

  if (changes.layout) {
    next.layout = { ...preferences.layout, ...definedOnly(changes.layout) };
  }

  if (changes.sections) {
    const sections = { ...preferences.sections };
    let orderTouched = false;

    for (const id of sectionIds) {
      const patch = changes.sections[id];
      if (!patch) continue;
      const clean = definedOnly(patch);
      if ("order" in clean) orderTouched = true;
      sections[id] = { ...preferences.sections[id], ...clean };
    }

    next.sections = sections;
    // keep order values clean (0..n-1, unique) after any reordering
    if (orderTouched) return reorderSections(next, sortedSectionIds(sections));
  }

  return next;
}

const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** Human-readable list of what differs between two configurations. */
export function describeChanges(before, after) {
  const items = [];
  const add = (item) => items.push(item);

  if (before.theme !== after.theme) {
    add({ key: "theme", label: "Theme", from: cap(before.theme), to: cap(after.theme) });
  }

  if (before.accentColor.toLowerCase() !== after.accentColor.toLowerCase()) {
    add({
      key: "accent",
      label: "Accent color",
      from: before.accentColor.toUpperCase(),
      to: after.accentColor.toUpperCase(),
      swatches: [before.accentColor, after.accentColor],
    });
  }

  if (before.fontFamily !== after.fontFamily) {
    add({
      key: "font",
      label: "Font",
      from: fontLabels[before.fontFamily] ?? before.fontFamily,
      to: fontLabels[after.fontFamily] ?? after.fontFamily,
    });
  }

  const layoutRows = [
    ["maxWidth", "Content width", maxWidthLabels],
    ["spacing", "Section spacing", spacingLabels],
    ["navigation", "Navigation", navigationLabels],
  ];
  for (const [key, label, labels] of layoutRows) {
    if (before.layout[key] !== after.layout[key]) {
      add({
        key: `layout-${key}`,
        label,
        from: labels[before.layout[key]]?.label ?? before.layout[key],
        to: labels[after.layout[key]]?.label ?? after.layout[key],
      });
    }
  }

  const beforeOrder = sortedSectionIds(before.sections);
  const afterOrder = sortedSectionIds(after.sections);

  for (const id of sectionIds) {
    const { label } = sectionDefinitions[id];
    const a = before.sections[id];
    const b = after.sections[id];

    if (a.visible !== b.visible) {
      add({
        key: `visible-${id}`,
        label,
        from: a.visible ? "Visible" : "Hidden",
        to: b.visible ? "Visible" : "Hidden",
      });
    }
    if (beforeOrder.indexOf(id) !== afterOrder.indexOf(id)) {
      add({
        key: `position-${id}`,
        label: `${label} position`,
        from: String(beforeOrder.indexOf(id) + 1),
        to: String(afterOrder.indexOf(id) + 1),
      });
    }
    if (a.style !== b.style) {
      add({ key: `style-${id}`, label: `${label} layout`, from: cap(a.style), to: cap(b.style) });
    }
  }

  return items;
}

/**
 * Validates a proposal against the *current* configuration.
 * Returns { ok: true, next, items } (items may be empty = nothing to change)
 * or { ok: false, error }. Never throws and never applies anything.
 */
export function evaluateProposal(preferences, changes) {
  const parsed = changesSchema.safeParse(changes);
  if (!parsed.success) {
    return { ok: false, error: "The proposal contains values that aren't allowed." };
  }

  const next = mergeChanges(preferences, parsed.data);
  const valid = preferencesSchema.safeParse(next);
  if (!valid.success) {
    return { ok: false, error: "The proposal doesn't produce a valid configuration." };
  }

  return { ok: true, next: valid.data, items: describeChanges(preferences, valid.data) };
}

/**
 * True when anything a proposal touches has been changed since the proposal was
 * made (`base` = the preferences it was generated against). A proposal that only
 * touches fields nobody has edited since is still safe to apply, so approving
 * two unrelated proposals in a row works. Reordering is compared as a whole
 * because one move shifts every other section.
 */
export function isProposalStale(base, current, changes) {
  if (!base || !changes) return false;

  for (const key of ["theme", "accentColor", "fontFamily"]) {
    if (changes[key] !== undefined && String(base[key]).toLowerCase() !== String(current[key]).toLowerCase()) {
      return true;
    }
  }

  for (const key of Object.keys(changes.layout ?? {})) {
    if (changes.layout[key] !== undefined && base.layout[key] !== current.layout[key]) return true;
  }

  let orderTouched = false;
  for (const id of sectionIds) {
    const patch = changes.sections?.[id];
    if (!patch) continue;
    for (const prop of Object.keys(patch)) {
      if (patch[prop] === undefined) continue;
      if (prop === "order") {
        orderTouched = true;
      } else if (base.sections[id][prop] !== current.sections[id][prop]) {
        return true;
      }
    }
  }

  if (orderTouched) {
    return sortedSectionIds(base.sections).join() !== sortedSectionIds(current.sections).join();
  }
  return false;
}