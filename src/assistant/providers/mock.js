import { sectionDefinitions, sectionIds, sortedSectionIds } from "@/engine/sections";

/*
 * TEMPORARY MOCK PROVIDER. This is NOT an AI. It matches keywords in the
 * message with simple rules so the chat UI, validation and approval flow can
 * be tested before a real model is connected. It is replaced by changing one
 * line in ../service.js.
 *
 * Test hooks: "/error" throws, "/invalid" returns a disallowed value,
 * "/unsafe" returns a change with an unknown property. Both must be rejected.
 */

export const MOCK_DELAY_MS = 800;

const COLORS = [
  ["emerald", "#059669"], ["green", "#059669"], ["blue", "#2563EB"], ["violet", "#7C3AED"],
  ["purple", "#7C3AED"], ["orange", "#EA580C"], ["pink", "#DB2777"], ["rose", "#DB2777"],
  ["amber", "#F59E0B"], ["yellow", "#F59E0B"], ["gold", "#F59E0B"], ["red", "#DC2626"],
  ["teal", "#0D9488"], ["indigo", "#4F46E5"], ["cyan", "#0891B2"],
];

const SECTION_WORDS = {
  hero: /\b(hero|header|banner|intro)\b/,
  stats: /\b(stats|statistics|numbers)\b/,
  services: /\b(services?|what i do)\b/,
  projects: /\b(projects?|work)\b/,
  skills: /\b(skills?|toolkit|tech stack)\b/,
  contact: /\bcontact\b/,
  about: /\babout\b/, // not a real section: used to answer honestly
};

const VARIANT_WORDS = {
  centered: /\b(centered|centred|centre|center)\b/, split: /\bsplit\b/, card: /\bcards?\b/,
  list: /\blist\b/, grid: /\bgrid\b/, featured: /\bfeatured\b/, categorized: /\bcategori[sz]ed\b/,
};

const labelOf = (id) => sectionDefinitions[id]?.label ?? "About";
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Sections named in the text, in the order they appear. */
function mentionedSections(t) {
  return Object.entries(SECTION_WORDS)
    .map(([id, pattern]) => ({ id, index: t.search(pattern) }))
    .filter((entry) => entry.index >= 0)
    .sort((a, b) => a.index - b.index)
    .map((entry) => entry.id);
}

function currentOrderText(prefs) {
  return sortedSectionIds(prefs.sections).map((id) => labelOf(id)).join(", ");
}

/** Pure keyword interpreter. Returns a response object (not yet validated). */
export function interpret(text, prefs) {
  const t = text.toLowerCase();

  if (t.trim() === "/invalid") {
    return { message: "Here is a change.", changes: { theme: "neon" }, requiresApproval: true };
  }
  if (t.trim() === "/unsafe") {
    return { message: "Here is a change.", changes: { sections: { hero: { component: "Evil" } } }, requiresApproval: true };
  }

  const changes = {};
  const notes = [];
  const issues = [];
  const sectionPatch = (id) => ((changes.sections ??= {})[id] ??= {});
  const mentioned = mentionedSections(t);
  const real = mentioned.filter((id) => id !== "about");

  // theme
  if (/\bdark\b/.test(t)) {
    changes.theme = "dark"; notes.push("switch to the dark theme");
  } else if (/\blight\b/.test(t) || (/\bwhite\b/.test(t) && /(palette|colou?r)/.test(t))) {
    changes.theme = "light"; notes.push("switch to the light theme");
  }

  // accent color
  const hex = t.match(/#[0-9a-f]{6}\b/i);
  if (hex) {
    changes.accentColor = hex[0].toUpperCase(); notes.push(`use ${hex[0].toUpperCase()} as the accent color`);
  } else {
    const named = COLORS.map(([name, value]) => ({ name, value, index: t.search(new RegExp(`\\b${name}\\b`)) }))
      .filter((c) => c.index >= 0).sort((a, b) => a.index - b.index)[0];
    if (named && /(accent|colou?r|palette|use|make|change|switch|set)/.test(t)) {
      changes.accentColor = named.value; notes.push(`use ${named.name} (${named.value}) as the accent color`);
    }
  }

  // font
  if (/\b(font|typography|typeface)\b/.test(t)) {
    const font = t.match(/\b(inter|roboto|poppins|system)\b/);
    if (font) { changes.fontFamily = font[1]; notes.push(`switch the font to ${font[1]}`); }
    else issues.push("Which font would you like? I can use Inter, Roboto, Poppins or System.");
  }

  // layout
  if (/full[- ]?width|edge[- ]to[- ]edge/.test(t)) { (changes.layout ??= {}).maxWidth = "full"; notes.push("make the content full width"); }
  else if (/\bnarrow(er)?\b/.test(t)) { (changes.layout ??= {}).maxWidth = "5xl"; notes.push("narrow the content width"); }
  else if (/\bmedium\b/.test(t)) { (changes.layout ??= {}).maxWidth = "6xl"; notes.push("use a medium content width"); }
  else if (/\bwid(e|er)\b/.test(t)) { (changes.layout ??= {}).maxWidth = "7xl"; notes.push("use a wide content width"); }

  if (/\b(spacious|airy|roomy|breathing room|more (spacing|space|whitespace|white space))\b/.test(t)) { (changes.layout ??= {}).spacing = "spacious"; notes.push("add more spacing between sections"); }
  else if (/\b(compact|tight(er)?|dense|less (spacing|space))\b/.test(t)) { (changes.layout ??= {}).spacing = "compact"; notes.push("tighten the spacing"); }
  else if (/\bcomfortable\b/.test(t)) { (changes.layout ??= {}).spacing = "comfortable"; notes.push("use comfortable spacing"); }

  if (/\b(side ?bar|side (nav|navigation|rail|menu)|vertical nav)/.test(t)) { (changes.layout ??= {}).navigation = "side"; notes.push("use the side navigation rail"); }
  else if (/\b(top (nav|navigation|bar|menu)|horizontal nav)/.test(t)) { (changes.layout ??= {}).navigation = "top"; notes.push("use the top navigation bar"); }

  // "minimalist": one clearly-explained interpretation using supported settings
  if (/\bminimal(ist|istic)?\b|\bclean(er)?\b|\bsimpl(e|er|ify)\b/.test(t) && !changes.layout?.spacing) {
    (changes.layout ??= {}).spacing = "spacious";
    changes.layout.maxWidth ??= "6xl";
    sectionPatch("stats").visible = false;
    notes.push("a more minimal look using what I can adjust: roomier spacing, a medium content width, and hiding the decorative Stats section");
  }

  // show / hide sections
  const hide = /\b(hide|remove|disable|turn off|get rid of)\b/.test(t);
  const show = /\b(show|unhide|bring back|enable|restore|turn on)\b/.test(t);
  if ((hide || show) && !/\bmove\b/.test(t)) {
    if (mentioned.includes("about")) issues.push(`There is no About section in this portfolio. The sections are: ${currentOrderText(prefs)}.`);
    for (const id of real) {
      sectionPatch(id).visible = show && !hide;
      notes.push(`${show && !hide ? "show" : "hide"} the ${labelOf(id)} section`);
    }
  }

  // move sections
  if (/\b(move|put|place|shift|reorder|rearrange)\b/.test(t) && !(hide || show)) {
    const above = /\b(above|before|ahead of|over)\b/.test(t);
    const below = /\b(below|after|under|beneath)\b/.test(t);
    const top = /\b(top|first|beginning)\b/.test(t);
    const bottom = /\b(bottom|last|end)\b/.test(t);
    const ids = sortedSectionIds(prefs.sections);
    let newOrder = null;

    if ((above || below) && mentioned.length >= 2) {
      const [subject, ref] = mentioned;
      if (subject === "about" || ref === "about") {
        issues.push(`There is no About section in this portfolio, so I can't use it as a reference. The current order is: ${currentOrderText(prefs)}.`);
      } else if (subject !== ref) {
        const rest = ids.filter((id) => id !== subject);
        rest.splice(rest.indexOf(ref) + (below ? 1 : 0), 0, subject);
        newOrder = rest;
        notes.push(`move ${labelOf(subject)} ${above ? "above" : "below"} ${labelOf(ref)}`);
      }
    } else if ((top || bottom) && real.length >= 1) {
      const subject = real[0];
      const rest = ids.filter((id) => id !== subject);
      newOrder = top ? [subject, ...rest] : [...rest, subject];
      notes.push(`move ${labelOf(subject)} to the ${top ? "top" : "bottom"}`);
    } else if (mentioned.length === 0 || (!above && !below && !top && !bottom)) {
      issues.push(`Where should it go? For example: "move projects above services". Current order: ${currentOrderText(prefs)}.`);
    }

    if (newOrder) {
      newOrder.forEach((id, index) => {
        if (ids.indexOf(id) !== index) sectionPatch(id).order = index;
      });
    }
  } else if (/\b(reorgani[sz]e|restructure|rearrange)\b/.test(t) && !(hide || show)) {
    issues.push(`I can reorder sections if you tell me how. Current order: ${currentOrderText(prefs)}. For example: "move skills above projects".`);
  }

  // layout variants: only switch to variants that really exist
  const variantEntry = Object.entries(VARIANT_WORDS).find(([, pattern]) => pattern.test(t));
  if (variantEntry && real.length >= 1) {
    const [requested] = variantEntry;
    for (const id of real) {
      const def = sectionDefinitions[id];
      if (def.variants.includes(requested)) {
        if (prefs.sections[id].style !== requested) {
          sectionPatch(id).style = requested; notes.push(`use the ${requested} layout for ${def.label}`);
        }
      } else {
        const state = def.planned.includes(requested) ? "is planned but not built yet" : "isn't available";
        issues.push(`The ${def.label} section only has the "${prefs.sections[id].style}" layout right now. The "${requested}" layout ${state}, so I can't switch to it.`);
      }
    }
  } else if (/\b(improve|better|redesign|enhance|fix)\b/.test(t) && /\blayout\b/.test(t) && real.length >= 1) {
    const def = sectionDefinitions[real[0]];
    issues.push(`The ${def.label} section has a single layout at the moment${def.planned.length ? ` (more are planned: ${def.planned.join(", ")})` : ""}. I can still adjust spacing, width or the accent color if that helps.`);
  }

  // drop anything that already matches the current configuration
  prune(changes, prefs);

  if (Object.keys(changes).length > 0) {
    const extra = issues.length ? ` I left out: ${issues.join(" ")}` : "";
    return { message: `I've prepared these changes: ${notes.join("; ")}. Nothing is applied until you approve it.${extra}`, changes, requiresApproval: true };
  }
  if (issues.length) return { message: issues.join(" "), changes: {}, requiresApproval: false };
  if (notes.length) return { message: "Your site is already set up that way, so there's nothing to change.", changes: {}, requiresApproval: false };

  return {
    message: "I'm a simulated assistant, so I only understand a few requests: theme (dark or light), accent color, font, content width, spacing, navigation, and showing, hiding or moving sections. Try \"switch to dark mode\" or \"hide my skills section\".",
    changes: {},
    requiresApproval: false,
  };
}

function prune(changes, prefs) {
  for (const key of ["theme", "accentColor", "fontFamily"]) {
    if (key in changes && String(changes[key]).toLowerCase() === String(prefs[key]).toLowerCase()) delete changes[key];
  }
  if (changes.layout) {
    for (const k of Object.keys(changes.layout)) if (changes.layout[k] === prefs.layout[k]) delete changes.layout[k];
    if (!Object.keys(changes.layout).length) delete changes.layout;
  }
  if (changes.sections) {
    for (const id of sectionIds) {
      const patch = changes.sections[id];
      if (!patch) continue;
      for (const k of Object.keys(patch)) if (patch[k] === prefs.sections[id][k]) delete patch[k];
      if (!Object.keys(patch).length) delete changes.sections[id];
    }
    if (!Object.keys(changes.sections).length) delete changes.sections;
  }
}

export async function respond({ message, preferences }) {
  await delay(MOCK_DELAY_MS);
  if (message.trim().toLowerCase() === "/error") throw new Error("Simulated provider failure");
  return interpret(message, preferences);
}