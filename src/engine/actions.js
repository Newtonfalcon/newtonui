import { sortedSectionIds } from "./sections";

/*
 * Pure preference transformations: (preferences, ...args) => nextPreferences.
 * No React, no store. The customization panel calls these today and the AI
 * agent will call the very same functions later. Whatever they return still
 * has to pass the store's Zod validation before it is applied, and they can
 * only touch UI preferences (never portfolio data).
 */

export const setTheme = (p, theme) => ({ ...p, theme });
export const setAccent = (p, accentColor) => ({ ...p, accentColor });
export const setFont = (p, fontFamily) => ({ ...p, fontFamily });

export const setLayout = (p, key, value) => ({
  ...p,
  layout: { ...p.layout, [key]: value },
});

export const toggleSection = (p, id) => {
  if (!p.sections[id]) return p;
  return {
    ...p,
    sections: { ...p.sections, [id]: { ...p.sections[id], visible: !p.sections[id].visible } },
  };
};

export const setSectionStyle = (p, id, style) => {
  if (!p.sections[id]) return p;
  return { ...p, sections: { ...p.sections, [id]: { ...p.sections[id], style } } };
};

/** Gives every section in `ids` order 0..n-1 (clean, unique numbers). */
export const reorderSections = (p, ids) => ({
  ...p,
  sections: Object.fromEntries(
    ids.map((id, order) => [id, { ...p.sections[id], order }])
  ),
});

export const moveSection = (p, id, direction) => {
  const ids = sortedSectionIds(p.sections);
  const from = ids.indexOf(id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= ids.length) return p;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  return reorderSections(p, ids);
};
