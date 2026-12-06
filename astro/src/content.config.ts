import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const schema = z.object({
  title: z.string(),
  permalink: z
    .string()
    .regex(/^\/.+\/$|^\/$/, "Use a leading and trailing slash"),
  legacyId: z.string().optional(),
  image: z.string().optional(),
  thumbnail: z.string().optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  draft: z.boolean().default(false),
  date: z.string().optional(),
});
export const collections = {
  pages: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/pages" }),
    schema,
  }),
  projects: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
    schema,
  }),
  news: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/news" }),
    schema: schema.extend({ date: z.string() }),
  }),
};
