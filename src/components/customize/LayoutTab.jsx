"use client";

import { setLayout } from "@/engine/actions";
import { maxWidthLabels, maxWidthOptions, navigationLabels, navigationOptions, spacingLabels, spacingOptions } from "@/engine/options";
import { Choice, Group } from "./controls";

const Box = ({ children }) => (
  <span className="flex h-12 w-full items-center justify-center overflow-hidden rounded-lg bg-surface" aria-hidden="true">
    {children}
  </span>
);
const widthFill = { "5xl": "55%", "6xl": "70%", "7xl": "85%", full: "100%" };
const gap = { compact: "gap-0.5", comfortable: "gap-1.5", spacious: "gap-3" };

const widthPreview = (id) => (
  <Box><span className="h-6 rounded-sm bg-accent/50" style={{ width: widthFill[id] ?? "70%" }} /></Box>
);
const spacingPreview = (id) => (
  <Box>
    <span className={`flex w-2/3 flex-col ${gap[id] ?? "gap-1.5"}`}>
      <span className="h-1.5 rounded-full bg-accent/60" /><span className="h-1.5 rounded-full bg-accent/60" /><span className="h-1.5 rounded-full bg-accent/60" />
    </span>
  </Box>
);
const navPreview = (id) => (
  <Box>
    <span className={`flex h-9 w-3/4 overflow-hidden rounded-md border border-fg/15 ${id === "side" ? "flex-row" : "flex-col"}`}>
      <span className={`bg-accent/60 ${id === "side" ? "w-1/4" : "h-1/4"}`} />
      <span className="flex-1 bg-card" />
    </span>
  </Box>
);

export default function LayoutTab({ preferences, run }) {
  const { layout } = preferences;
  const build = (opts, labels, preview) =>
    opts.map((id) => ({ value: id, label: labels[id]?.label ?? id, hint: labels[id]?.hint, preview: preview(id) }));

  return (
    <>
      <Group title="Content width" hint="Maximum page width on large screens">
        <Choice name="width" label="Maximum content width" value={layout.maxWidth} onChange={(v) => run(setLayout, "maxWidth", v)} options={build(maxWidthOptions, maxWidthLabels, widthPreview)} />
      </Group>
      <Group title="Section spacing" hint="Vertical breathing room">
        <Choice name="spacing" label="Section spacing" value={layout.spacing} onChange={(v) => run(setLayout, "spacing", v)} columns={3} options={build(spacingOptions, spacingLabels, spacingPreview)} />
      </Group>
      <Group title="Navigation">
        <Choice name="nav" label="Navigation layout" value={layout.navigation} onChange={(v) => run(setLayout, "navigation", v)} options={build(navigationOptions, navigationLabels, navPreview)} />
        <p className="mt-2 text-[11px] leading-relaxed text-fg/50">
          The side rail applies on tablets and desktops. Phones always use the compact island menu.
        </p>
      </Group>
    </>
  );
}
