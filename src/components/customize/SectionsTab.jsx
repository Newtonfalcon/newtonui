"use client";

import { ChevronDown, ChevronUp, Eye, EyeOff, GripVertical } from "lucide-react";
import { Reorder, useDragControls } from "framer-motion";
import { moveSection, reorderSections, setSectionStyle, toggleSection } from "@/engine/actions";
import { sectionDefinitions, sortedSectionIds } from "@/engine/sections";
import { Group, Switch } from "./controls";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function Row({ id, index, total, config, run }) {
  const controls = useDragControls();
  const def = sectionDefinitions[id];
  const visible = config.visible;
  const step = "grid size-8 place-items-center rounded-full bg-surface text-fg/70 transition hover:text-fg disabled:opacity-30";

  return (
    <Reorder.Item
      as="li"
      value={id}
      dragListener={false}
      dragControls={controls}
      data-testid={`section-row-${id}`}
      whileDrag={{ scale: 1.02, boxShadow: "0 12px 32px rgba(0,0,0,.25)", zIndex: 10 }}
      className={`rounded-2xl border border-fg/10 bg-card p-3 ${visible ? "" : "opacity-60"}`}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid={`handle-${id}`}
          aria-label={`Drag to reorder ${def.label}`}
          onPointerDown={(e) => {
            e.preventDefault();
            controls.start(e);
          }}
          className="grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-full text-fg/45 hover:text-fg active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </button>
        <span data-testid={`position-${id}`} className="grid size-6 shrink-0 place-items-center rounded-md bg-accent/15 text-xs font-semibold text-accent">
          {index + 1}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{def.label}</span>
        {!visible && (
          <span className="flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] text-fg/60">
            <EyeOff size={11} /> Hidden
          </span>
        )}
        <Switch
          checked={visible}
          onChange={() => run(toggleSection, id)}
          label={`${visible ? "Hide" : "Show"} ${def.label}`}
          testId={`toggle-${id}`}
        />
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 pl-10">
        {def.variants.length > 1 ? (
          <label className="flex items-center gap-2 text-xs text-fg/60">
            Layout
            <select
              data-testid={`variant-${id}`}
              value={config.style}
              onChange={(e) => run(setSectionStyle, id, e.target.value)}
              className="rounded-lg border border-fg/15 bg-page px-2 py-1 text-xs text-fg"
            >
              {def.variants.map((v) => (
                <option key={v} value={v}>{cap(v)}</option>
              ))}
            </select>
          </label>
        ) : (
          <span
            data-testid={`layout-${id}`}
            title={def.planned.length ? `More layouts planned: ${def.planned.join(", ")}` : "Only one layout available"}
            className="flex items-center gap-1.5 text-xs text-fg/55"
          >
            Layout <span className="rounded-full bg-surface px-2 py-0.5 text-fg/80">{cap(config.style)}</span>
          </span>
        )}
        <span className="flex gap-1.5">
          <button type="button" aria-label={`Move ${def.label} up`} data-testid={`up-${id}`} disabled={index === 0} onClick={() => run(moveSection, id, -1)} className={step}>
            <ChevronUp size={15} />
          </button>
          <button type="button" aria-label={`Move ${def.label} down`} data-testid={`down-${id}`} disabled={index === total - 1} onClick={() => run(moveSection, id, 1)} className={step}>
            <ChevronDown size={15} />
          </button>
        </span>
      </div>
    </Reorder.Item>
  );
}

export default function SectionsTab({ preferences, run }) {
  const ids = sortedSectionIds(preferences.sections);
  return (
    <Group title="Page sections" hint={`${ids.filter((i) => preferences.sections[i].visible).length} of ${ids.length} visible`}>
      <Reorder.Group as="ul" axis="y" values={ids} onReorder={(next) => run(reorderSections, next)} data-testid="section-list" className="space-y-2">
        {ids.map((id, i) => (
          <Row key={id} id={id} index={i} total={ids.length} config={preferences.sections[id]} run={run} />
        ))}
      </Reorder.Group>
      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-fg/50">
        <Eye size={13} className="mt-0.5 shrink-0" />
        Drag the handle or use the arrows to reorder. Hidden sections are removed from the page and from the navigation.
      </p>
    </Group>
  );
}
