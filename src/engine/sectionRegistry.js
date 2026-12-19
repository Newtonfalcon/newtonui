import Hero from "@/components/sections/Hero";
import Stats from "@/components/sections/Stats";
import Services from "@/components/sections/Services";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Contact from "@/components/sections/Contact";

/*
 * The ONLY components the renderer may select. Preferences (and later the AI
 * agent) can only reference these ids; they can never supply a component,
 * a path or code. Keys must match sectionDefinitions in ./sections.
 */
export const sectionRegistry = Object.freeze({
  hero: Hero,
  stats: Stats,
  services: Services,
  projects: Projects,
  skills: Skills,
  contact: Contact,
});