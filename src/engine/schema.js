import { z } from "zod";
import { sectionDefinitions, sectionIds } from "./sections";

const sectionConfigSchema = (variants) =>
  z
    .object({
      visible: z.boolean(),
      order: z.number().int().min(0).max(99),
      style: z.enum(variants),
    })
    .strict();

const sectionsSchema = z
  .object(
    Object.fromEntries(
      sectionIds.map((id) => [id, sectionConfigSchema(sectionDefinitions[id].variants)])
    )
  )
  .strict();

export const preferencesSchema = z.object({
  theme: z.enum(["light", "dark"]),

  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/),

  fontFamily: z.enum([
    "inter",
    "roboto",
    "poppins",
    "system",
  ]),

  layout: z.object({
    maxWidth: z.enum(["5xl", "6xl", "7xl", "full"]),
    spacing: z.enum(["compact", "comfortable", "spacious"]),
    navigation: z.enum(["top", "side"]),
  }).strict(),

  sections: sectionsSchema,
}).strict();