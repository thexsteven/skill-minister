import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { z } from "zod";

export const libraryPath = "brand/pronunciation.json";
export const folder = "exports/pronunciation";
const receipt = `${folder}/dictionary.json`;
const field = z.string().trim().min(1).max(100).regex(/^[^\p{Cc}[\]<>]+$/u);
export const entry = z.strictObject({
  term: field, pronunciation: field,
  language: z.string().regex(/^[a-z]{2,3}(-[A-Z]{2})?$/),
  ipa: field.optional(),
  example: z.string().trim().min(1).max(280).optional(),
  variants: z.array(z.strictObject({
    alias: field, status: z.enum(["draft", "tested", "revise", "approved"]),
  })).min(1).max(20),
}).refine(e => new Set(e.variants.map(v => v.alias)).size === e.variants.length &&
  e.variants.filter(v => v.status === "approved").length <= 1, "Doppelte Variante oder Freigabe");
export const library = z.array(entry).refine(items =>
  new Set(items.map(e => e.term)).size === items.length, "Doppelter Begriff");
export type Entry = z.infer<typeof entry>;
export type Rule = { term: string; alias: string };
export const hash = (data: unknown) => createHash("sha256").update(JSON.stringify(data)).digest("hex");

export function readLibrary(path = libraryPath) {
  return library.parse(JSON.parse(readFileSync(path, "utf8")));
}

export function rulesFor(entries: Entry[], trial = false): Rule[] {
  return entries.flatMap(e => {
    const variant = e.variants.find(v => v.status === "approved") ??
      (trial ? e.variants.find(v => v.status !== "revise") : undefined);
    return variant ? [{ term: e.term, alias: variant.alias }] : [];
  }).sort((a, b) => b.term.length - a.term.length || a.term.localeCompare(b.term, "en"));
}

export async function eleven(path: string, body: unknown) {
  const key = parseEnv(readFileSync(".env", "utf8")).ELEVENLABS_API_KEY;
  if (!key) throw new Error("ELEVENLABS_API_KEY fehlt in .env");
  const response = await fetch(`https://api.elevenlabs.io/v1/${path}`, {
    method: "POST", redirect: "error", body: JSON.stringify(body),
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
  });
  const result = await response.json();
  if (!response.ok) {
    const status = result.detail?.status;
    const reason = typeof status === "string" && /^[a-z_]+$/.test(status) ? status : "Fehler";
    throw new Error(`ElevenLabs HTTP ${response.status} (${reason})`);
  }
  return result;
}

const remote = z.object({ id: z.string().min(1), version_id: z.string().min(1) });
export function locator(rules: Rule[]) {
  if (!rules.length || !existsSync(receipt)) return;
  const state = JSON.parse(readFileSync(receipt, "utf8"));
  if (state.hash !== hash(rules)) return;
  const { id, version_id } = remote.parse(state);
  return { pronunciation_dictionary_id: id, version_id };
}

export async function sync(rules: Rule[]) {
  if (!rules.length) throw new Error("Keine Regeln für den Upload");
  if (locator(rules)) return "Wörterbuch ist aktuell.";
  const result = remote.parse(await eleven("pronunciation-dictionaries/add-from-rules", {
    name: `Skill Minister · ${hash(rules).slice(0, 10)}`,
    rules: rules.map(({ term, alias }) => ({ type: "alias", string_to_replace: term, alias })),
  }));
  mkdirSync(folder, { recursive: true });
  writeFileSync(receipt, JSON.stringify({ ...result, hash: hash(rules) }));
  return `${rules.length} Regeln als neue Wörterbuchfassung synchronisiert.`;
}

if (import.meta.main) {
  try {
    console.log(await sync(rulesFor(readLibrary(), process.argv.includes("--trial"))));
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Synchronisierung fehlgeschlagen.");
    process.exitCode = 1;
  }
}
