export const STORAGE_KEY = "newton-portfolio-ui-v1";

/*
 * Applies preferences to <html>. It must stay self-contained (no outside
 * references) because it is also stringified into an inline script that runs
 * before first paint, so a saved dark theme never flashes light.
 */
export function applyTheme(p) {
  var fonts = {
    inter: "Inter, sans-serif",
    roboto: "Roboto, sans-serif",
    poppins: "Poppins, sans-serif",
    system: "system-ui, sans-serif",
  };
  var root = document.documentElement;

  if (p.theme === "light" || p.theme === "dark") root.dataset.theme = p.theme;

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

  if (Object.prototype.hasOwnProperty.call(fonts, p.fontFamily)) {
    root.style.setProperty("--app-font", fonts[p.fontFamily]);
  }
}

export const themeBootstrapScript =
  "try{var s=localStorage.getItem(" +
  JSON.stringify(STORAGE_KEY) +
  ");if(s){(" +
  applyTheme.toString() +
  ")(JSON.parse(s))}}catch(e){}";