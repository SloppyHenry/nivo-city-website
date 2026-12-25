// Editorial content, one file per language: src/content/<collection>/<lang>/<id>.
// Pages are built from sections so editors can reorder and extend them in the CMS.
// Links starting with "@" point to a page by its internal name, e.g. "@download#server".
import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const link = z.object({ label: z.string(), link: z.string(), primary: z.boolean().default(false) });
const image = z.object({ src: z.string(), alt: z.string(), caption: z.string().optional(), upcoming: z.boolean().default(false) });
const accent = z.enum(["cyan", "pink", "yellow", "green", "orange", "violet"]).optional();

const section = z.discriminatedUnion("type", [
  z.object({ type: z.literal("hero"), label: z.string().optional(), text: z.string(), image: z.string(), buttons: z.array(link).default([]) }),
  z.object({ type: z.literal("spotlight") }),
  z.object({
    type: z.literal("showcase"),
    label: z.string().optional(),
    title: z.string(),
    intro: z.string().optional(),
    items: z.array(z.object({
      tab: z.string(),
      tag: z.string().optional(),
      title: z.string(),
      text: z.string(),
      bullets: z.array(z.string()).default([]),
      image: image,
      accent,
      button: link.optional(),
    })),
  }),
  z.object({
    type: z.literal("tiles"),
    label: z.string().optional(),
    title: z.string(),
    intro: z.string().optional(),
    items: z.array(z.object({
      tag: z.string().optional(),
      title: z.string(),
      text: z.string().optional(),
      image: image,
      accent,
      link: z.string().optional(),
    })),
  }),
  z.object({
    type: z.literal("steps"),
    label: z.string().optional(),
    title: z.string(),
    items: z.array(z.object({
      title: z.string(),
      text: z.string(),
      accent,
    })),
  }),
  z.object({
    type: z.literal("cards"),
    label: z.string().optional(),
    title: z.string().optional(),
    items: z.array(z.object({ title: z.string(), text: z.string(), stat: z.string().optional(), accent })),
  }),
  z.object({
    type: z.literal("split"),
    image: image,
    imageRight: z.boolean().default(false),
    label: z.string().optional(),
    title: z.string(),
    text: z.string(),
    button: link.optional(),
  }),
  z.object({ type: z.literal("gallery"), label: z.string().optional(), title: z.string(), images: z.array(image) }),
  z.object({
    type: z.literal("table"),
    title: z.string(),
    columns: z.array(z.string()),
    rows: z.array(z.object({ cells: z.array(z.string()) })),
    note: z.string().optional(),
  }),
  z.object({ type: z.literal("notice"), text: z.string() }),
  z.object({ type: z.literal("news"), count: z.number().default(3) }),
  z.object({ type: z.literal("downloads") }),
  z.object({ type: z.literal("app") }),
  z.object({ type: z.literal("releases") }),
  z.object({ type: z.literal("cta"), title: z.string(), text: z.string(), button: link, image: z.string().optional() }),
  z.object({ type: z.literal("faq"), label: z.string().optional(), title: z.string(), items: z.array(z.object({ q: z.string(), a: z.string() })) }),
  z.object({ type: z.literal("text"), title: z.string().optional(), body: z.string(), id: z.string().optional() }),
]);

const pages = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/pages" }),
  schema: z.object({ title: z.string(), description: z.string().optional(), heading: z.string().optional(), sections: z.array(section) }),
});

const news = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/news" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    teaser: z.string(),
    image: z.string().optional(),
    tag: z.string().optional(),
    link: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const legal = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/legal" }),
  schema: z.object({ title: z.string() }),
});

export const collections = { pages, news, legal };
