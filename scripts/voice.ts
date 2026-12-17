import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { z } from "zod";
import { speechResponse } from "./elevenlabs-timing.ts";

export const voice = {
  name: "Captain Comedy",
  id: "8tJgFGd1nr7H5KLTvjjt",
  model_id: "eleven_v3",
  language_code: "de",
} as const;

export const voiceTake = speechResponse.extend({
  voice: z.object({
    id: z.literal(voice.id),
    model_id: z.literal(voice.model_id),
    language_code: z.literal(voice.language_code),
  }),
  text: z.string().min(1),
}).refine(take => take.alignment.characters.join("") === take.text, "Zeitmarken passen nicht zum Text");

export async function synthesize(text: string, stability: 0 | 0.5 | 1 = 0.5) {
  const key = parseEnv(readFileSync(".env", "utf8")).ELEVENLABS_API_KEY;
  if (!key) throw new Error("ELEVENLABS_API_KEY fehlt in .env");
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice.id}/with-timestamps`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    redirect: "error",
    body: JSON.stringify({
      text, model_id: voice.model_id, language_code: voice.language_code,
      voice_settings: { stability },
    }),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(`ElevenLabs HTTP ${response.status} (${result.detail?.status ?? "Fehler"})`);
  }
  return { voice, text, stability, ...speechResponse.parse(result) };
}
