import { z } from "zod";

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
}).strict();