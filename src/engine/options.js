import { preferencesSchema } from "./schema";
import { FONT_STACKS } from "./theme";

/*
 * Option lists for the customization UI. The values come from the Zod schema,
 * so the UI can only ever offer what validation accepts. Labels are display
 * text only; a schema value without a label falls back to its raw value.
 */
const { shape } = preferencesSchema;

export const themeOptions = shape.theme.options;
export const fontOptions = shape.fontFamily.options;
export const maxWidthOptions = shape.layout.shape.maxWidth.options;
export const spacingOptions = shape.layout.shape.spacing.options;
export const navigationOptions = shape.layout.shape.navigation.options;

export const fontLabels = { inter: "Inter", roboto: "Roboto", poppins: "Poppins", system: "System" };
export const fontStack = (id) => FONT_STACKS[id];

export const maxWidthLabels = {
  "5xl": { label: "Narrow", hint: "1024px" },
  "6xl": { label: "Medium", hint: "1152px" },
  "7xl": { label: "Wide", hint: "1400px" },
  full: { label: "Full", hint: "Edge to edge" },
};
export const spacingLabels = {
  compact: { label: "Compact", hint: "Tight" },
  comfortable: { label: "Comfortable", hint: "Default" },
  spacious: { label: "Spacious", hint: "Airy" },
};
export const navigationLabels = {
  top: { label: "Top bar", hint: "Across the top" },
  side: { label: "Side rail", hint: "Fixed on the left" },
};

export const accentPresets = [
  { name: "Violet", value: "#7C3AED" },
  { name: "Blue", value: "#2563EB" },
  { name: "Emerald", value: "#059669" },
  { name: "Orange", value: "#EA580C" },
  { name: "Pink", value: "#DB2777" },
  { name: "Amber", value: "#F59E0B" },
];

export const HEX_PATTERN = /^#[0-9A-Fa-f]{6}$/;
