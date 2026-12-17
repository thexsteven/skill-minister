import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { z } from "zod";

const alignment = z.object({
  characters: z.array(z.string().min(1)).nonempty(),
  character_start_times_seconds: z.array(z.number().nonnegative()),
  character_end_times_seconds: z.array(z.number().nonnegative()),
});

export const speechResponse = z.object({
  audio_base64: z.base64().min(1),
  alignment,
  normalized_alignment: alignment.nullish(),
});

export function words(data: z.infer<typeof alignment>, durationMs: number) {
  const {
    characters,
    character_start_times_seconds: starts,
    character_end_times_seconds: ends,
  } = data;
  if (characters.length !== starts.length || characters.length !== ends.length) {
    throw new Error("Unterschiedliche Arraylängen im Alignment.");
  }

  const result: { text: string; startMs: number; endMs: number }[] = [];
  let first = 0;
  for (let i = 0; i < characters.length; i++) {
    if (starts[i] < (ends[i - 1] ?? 0) || ends[i] < starts[i] || ends[i] * 1000 > durationMs) {
      throw new Error(`Ungültige Zeit bei Zeichen ${i}.`);
    }
    if (/^\s+$/u.test(characters[i])) {
      first = i + 1;
    } else if (i === characters.length - 1 || /^\s+$/u.test(characters[i + 1])) {
      const startMs = Math.round(starts[first] * 1000);
      const endMs = Math.round(ends[i] * 1000);
      if (endMs <= startMs) throw new Error("Wort ohne messbare Dauer.");
      result.push({ text: characters.slice(first, i + 1).join(""), startMs, endMs });
    }
  }
  if (!result.length) throw new Error("Alignment ohne Wörter.");
  return result;
}

function audioHash(audio: Buffer) {
  return createHash("sha256").update(audio).digest("hex");
}

export function readTake(input: unknown, script: string) {
  const data = speechResponse.parse(input);
  if (data.alignment.characters.join("") !== script) {
    throw new Error("Alignment passt nicht zum Skript.");
  }
  const audio = Buffer.from(data.audio_base64, "base64");
  // Der Spike verwendet kurze WAV-Takes. Nur lokale Bytes über die Pipe dekodieren.
  let pcm: Buffer;
  try {
    pcm = execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-xerror",
        "-f",
        "wav",
        "-i",
        "pipe:0",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-f",
        "s16le",
        "pipe:1",
      ],
      { input: audio, stdio: "pipe", maxBuffer: 4_000_000 },
    );
  } catch (error) {
    throw new Error("FFmpeg konnte das WAV-Audio nicht dekodieren.", { cause: error });
  }
  if (!pcm.length) throw new Error("Audio enthält keine Samples.");
  const durationMs = pcm.length / 2 / 48;
  const original = words(data.alignment, durationMs);
  const normalized = data.normalized_alignment;
  return {
    audio,
    timing: {
      sha256: audioHash(audio),
      durationMs,
      words: original,
      normalizedWords: normalized ? words(normalized, durationMs) : null,
      reviewText: normalized != null && normalized.characters.join("") !== script,
    },
  };
}

export function checkedTiming(audio: Buffer, timing: ReturnType<typeof readTake>["timing"]) {
  if (audioHash(audio) !== timing.sha256) throw new Error("Audio geändert. Zeitmarken ungültig.");
  return timing;
}
