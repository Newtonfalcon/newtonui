import { preferencesSchema } from "./schema";

export const STORAGE_KEY = "newton-portfolio-ui-v1";

// CSS font stacks for every fontFamily the schema allows.
export const FONT_STACKS = {
  inter: "Inter, sans-serif",
  roboto: "Roboto, sans-serif",
  poppins: "Poppins, sans-serif",
  system: "system-ui, sans-serif",
};

// Allowed values come straight from the Zod schema, so the pre-paint script,
// the validation and the UI can never disagree about what is supported.
const { shape } = preferencesSchema;
export const themeAllowed = {
  theme: shape.theme.options,
  width: shape.layout.shape.maxWidth.options,
  spacing: shape.layout.shape.spacing.options,
  nav: shape.layout.shape.navigation.options,
  fonts: FONT_STACKS,
};

/*
 * Applies preferences to <html> (theme, accent, font, layout attributes).
 * It must stay self-contained (no outside references) because it is also
 * stringified into an inline script that runs before first paint, so saved
 * preferences never flash the defaults. Unknown or invalid values are ignored.
 */
export function applyThemeValues(p, a) {
  var root = document.documentElement;

  if (a.theme.indexOf(p.theme) > -1) root.dataset.theme = p.theme;

  if (/^#[0-9A-Fa-f]{6}$/.test(p.accentColor)) {
    var h = p.accentColor.slice(1);
    var lin = function (v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    var L =
      0.2126 * lin(parseInt(h.slice(0, 2), 16)) +
      0.7152 * lin(parseInt(h.slice(2, 4), 16)) +
      0.0722 * lin(parseInt(h.slice(4, 6), 16));
    root.style.setProperty("--accent-color", p.accentColor);
    // readable text on top of the accent, whichever colour the user picks
    root.style.setProperty("--accent-fg", L > 0.179 ? "#0a0a0a" : "#ffffff");
  }

  if (Object.prototype.hasOwnProperty.call(a.fonts, p.fontFamily)) {
    root.style.setProperty("--app-font", a.fonts[p.fontFamily]);
  }

  var lay = p.layout;
  if (lay && typeof lay === "object") {
    if (a.width.indexOf(lay.maxWidth) > -1) root.dataset.width = lay.maxWidth;
    if (a.spacing.indexOf(lay.spacing) > -1) root.dataset.spacing = lay.spacing;
    if (a.nav.indexOf(lay.navigation) > -1) root.dataset.nav = lay.navigation;
  }
}

/**
 * Public entry point. `allowed` defaults to the schema-derived lists, so calling
 * applyTheme(preferences) with one argument works and can never silently skip
 * the theme/layout updates.
 */
export const applyTheme = (p, a = themeAllowed) => applyThemeValues(p, a);

export const themeBootstrapScript =
  "try{var s=localStorage.getItem(" +
  JSON.stringify(STORAGE_KEY) +
  ");if(s){document.documentElement.dataset.prefs=\"1\";(" +
  applyThemeValues.toString() +
  ")(JSON.parse(s)," +
  JSON.stringify(themeAllowed) +
  ")}}catch(e){}";