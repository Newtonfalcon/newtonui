/*
 * Single source of truth for section ids and the style variants that are
 * actually implemented. The schema, defaults, registry and UI all derive from
 * this file, so they cannot drift apart.
 *
 * `variants`  = implemented layouts (the only values the schema accepts).
 * `planned`   = layouts not built yet. They are documentation only and are
 *               rejected by validation until a component really supports them.
 */
export const sectionDefinitions = {
  hero: { label: "Hero", variants: ["minimal"], defaultStyle: "minimal", planned: ["centered", "split"] },
  stats: { label: "Stats", variants: ["default"], defaultStyle: "default", planned: [] },
  services: { label: "Services", variants: ["list"], defaultStyle: "list", planned: ["grid", "cards"] },
  projects: { label: "Projects", variants: ["grid"], defaultStyle: "grid", planned: ["list", "featured"] },
  skills: { label: "Skills", variants: ["grid"], defaultStyle: "grid", planned: ["list", "categorized"] },
  contact: { label: "Contact", variants: ["minimal"], defaultStyle: "minimal", planned: ["card", "split"] },
};

export const sectionIds = Object.keys(sectionDefinitions);

/** Known section ids sorted by configured order (ties keep the default page order). */
export function sortedSectionIds(sections) {
  const source = sections && typeof sections === "object" ? sections : {};
  return sectionIds
    .map((id, index) => ({
      id,
      index,
      order: Number.isInteger(source[id]?.order) ? source[id].order : index,
    }))
    .sort((a, b) => a.order - b.order || a.index - b.index)
    .map((entry) => entry.id);
}   