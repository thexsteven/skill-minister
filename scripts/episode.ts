import { statSync } from "node:fs";
import { basename, join } from "node:path";
import { z } from "zod";

const text = z.string().trim().min(1);
const localPath = text.regex(/^(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)+$/);
const statuses = [
  "idea",
  "research",
  "script",
  "storyboard",
  "voiceover",
  "animation",
  "composition",
  "rendering",
  "review",
  "published",
  "analytics",
] as const;

export const episode = z
  .strictObject({
    id: z.string().regex(/^EP-\d{4}$/),
    title: text,
    topic: text,
    format: z.enum(["short", "explainer", "test"]),
    language: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/),
    platforms: z.array(z.enum(["youtube", "instagram", "tiktok"])),
    status: z.enum(statuses),
    sources: z.array(z.strictObject({ title: text, url: z.httpUrl() })),
    scenes: z.array(
      z.strictObject({
        file: localPath.regex(/^scenes\/.+\.html$/),
        assets: z.array(localPath),
      }),
    ),
    publishedOn: z.iso.date().nullable(),
    review: z.strictObject({
      facts: z.boolean(),
      rights: z.boolean(),
      technical: z.boolean(),
      creative: z.boolean(),
    }),
  })
  .refine(
    (e) =>
      e.format === "test"
        ? e.id === "EP-0000" && !e.platforms.length
        : e.id !== "EP-0000" && e.platforms.length > 0,
    "Nur EP-0000 ist ein Test ohne Zielplattform.",
  )
  .refine(
    (e) => statuses.indexOf(e.status) < statuses.indexOf("rendering") || e.scenes.length > 0,
    "Ab dem Rendering ist mindestens eine Szene erforderlich.",
  )
  .refine(
    (e) =>
      ["published", "analytics"].includes(e.status)
        ? e.format !== "test" && e.publishedOn !== null && Object.values(e.review).every(Boolean)
        : e.publishedOn === null,
    "Veröffentlichte Folgen brauchen Datum und alle Prüfungen. Vorher bleibt publishedOn null.",
  );

export function validateEpisode(directory: string, data: unknown) {
  const result = episode.parse(data);
  if (result.id !== basename(directory)) {
    throw new Error(`Ordner und Episoden-ID stimmen nicht überein: ${result.id}`);
  }
  for (const scene of result.scenes) {
    for (const file of [scene.file, ...scene.assets]) {
      if (!statSync(join(directory, file), { throwIfNoEntry: false })?.isFile()) {
        throw new Error(`${result.id}: Datei fehlt: ${file}`);
      }
    }
  }
  return result;
}
