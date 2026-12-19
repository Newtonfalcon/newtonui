import { sectionDefinitions, sectionIds } from "./sections";

export const defaultPreferences = {
  theme: "light",
  accentColor: "#7C3AED",
  fontFamily: "inter",

  layout: {
    maxWidth: "7xl",
    spacing: "comfortable",
    navigation: "top",
  },

  // Portfolio sections: visibility, order and layout variant. UI config only;
  // the content itself lives in src/data.
  sections: Object.fromEntries(
    sectionIds.map((id, index) => [
      id,
      { visible: true, order: index, style: sectionDefinitions[id].defaultStyle },
    ])
  ),
};