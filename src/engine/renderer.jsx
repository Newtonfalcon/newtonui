"use client";

import { useUIStore } from "./store";
import { sectionRegistry } from "./sectionRegistry";
import { sectionDefinitions, sortedSectionIds } from "./sections";

/**
 * Pure: turns section preferences into an ordered list of things to render.
 * Skips hidden sections, anything missing from the registry, and malformed
 * config. An unsupported style falls back to the section's default style.
 */
export function getRenderPlan(sections) {
  return sortedSectionIds(sections).flatMap((id) => {
    const config = sections?.[id];
    if (!config || config.visible !== true) return [];
    if (!Object.hasOwn(sectionRegistry, id)) return [];

    const { variants, defaultStyle } = sectionDefinitions[id];
    const variant = variants.includes(config.style) ? config.style : defaultStyle;

    return [{ id, Component: sectionRegistry[id], variant }];
  });
}

export default function DynamicSections() {
  const sections = useUIStore((state) => state.preferences.sections);
  const plan = getRenderPlan(sections);

  if (plan.length === 0) {
    return (
      <p className="px-6 py-24 text-center text-sm text-fg/60">
        Every section is hidden. Open the customize panel to bring them back.
      </p>
    );
  }

  return plan.map(({ id, Component, variant }) => (
    <div key={id} data-section={id}>
      <Component variant={variant} />
    </div>
  ));
}