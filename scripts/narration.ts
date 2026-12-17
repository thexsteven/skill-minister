import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { captions, toSrt } from "./captions.ts";
import { words } from "./elevenlabs-timing.ts";
import { fps, mouthShape } from "./minister.ts";
import type { Replacement } from "./segments.ts";
import { voiceTake } from "./voice.ts";

export function narration(directory: string, input: unknown, length: number, leadMs = 200, patches: Replacement[] = []) {
  const take = voiceTake.parse(input);
  let speech = words(take.alignment, length * 1000 - leadMs)
    .filter(w => !w.text.startsWith("["))
    .map(w => ({ ...w, startMs: w.startMs + leadMs, endMs: w.endMs + leadMs }));
  const wav = `${directory}/assets/voice.wav`;
  const samples = execFileSync("ffmpeg", [
    "-v", "error", "-f", "mp3", "-i", "pipe:0", "-af",
    `volume=-4dB,adelay=${leadMs}:all=1,apad=whole_dur=${length}`,
    "-ac", "1", "-ar", "48000", "-f", "s16le", "pipe:1",
  ], { input: Buffer.from(take.audio_base64, "base64"), maxBuffer: length * 96000 + 1024 });
  const stride = 48000 / fps;
  const frames = Math.round(length * fps);
  if (samples.length !== frames * stride * 2) throw new Error("Unvollständiger Take");
  let previous = 0;
  const windows = patches.map(({ startMs, endMs, take: part }) => {
    if (startMs < previous || endMs <= startMs || endMs + leadMs > length * 1000) {
      throw new Error("Überlappende oder ungültige Satzfenster");
    }
    previous = endMs;
    const audio = execFileSync("ffmpeg", [
      "-v", "error", "-f", "mp3", "-i", "pipe:0", "-af", "volume=-4dB",
      "-ac", "1", "-ar", "48000", "-f", "s16le", "pipe:1",
    ], { input: Buffer.from(part.audio_base64, "base64"), maxBuffer: length * 96000 + 1024 });
    const slot = endMs - startMs;
    const duration = Math.max(audio.length / 96, (part.alignment.character_end_times_seconds.at(-1) ?? 0) * 1000);
    if (duration > slot) throw new Error(`Satz länger als Schnittfenster. Timing prüfen: ${part.text}`);
    const from = leadMs + startMs;
    const to = leadMs + endMs;
    const offset = from + Math.floor((slot - duration) / 2);
    samples.fill(0, from * 96, to * 96);
    audio.copy(samples, offset * 96);
    speech = speech.filter(w => w.endMs <= from || w.startMs >= to);
    for (const w of words(part.alignment, slot)) {
      if (!w.text.startsWith("[")) speech.push({ ...w, startMs: offset + w.startMs, endMs: offset + w.endMs });
    }
    return { from, to, offset, alignment: part.spoken ?? part.alignment };
  });
  speech.sort((a, b) => a.startMs - b.startMs);
  const subtitles = captions({ words: speech, durationMs: length * 1000, reviewText: false });
  execFileSync("ffmpeg", [
    "-v", "error", "-f", "s16le", "-ac", "1", "-ar", "48000", "-i", "pipe:0", "-y", wav,
  ], { input: samples });
  const vtt = toSrt(subtitles).replace(/(\d\d),(\d{3})/g, "$1.$2");
  writeFileSync(`${directory}/assets/voice.vtt`, `WEBVTT\n\n${vtt}`);
  // Zeichenzeit und Pegel folgen der Sprachspur, auch bei pausierter Körperzeit.
  const levels = Array.from({ length: frames }, (_, i) => {
    let sum = 0;
    for (let j = 0; j < stride; j++) sum += samples.readInt16LE(2 * (i * stride + j)) ** 2;
    return Math.sqrt(sum / stride);
  });
  const peak = Math.max(...levels);
  const mouths = levels.map((rms, i) => {
    const ms = (i + 0.5) * 1000 / fps;
    if (!speech.some(w => ms >= w.startMs && ms < w.endMs)) return "mouth_MBP";
    const patch = windows.find(w => ms >= w.from && ms < w.to);
    const alignment = patch?.alignment ?? take.spoken ?? take.alignment;
    const j = alignment.character_end_times_seconds.findIndex(end => end * 1000 > ms - (patch?.offset ?? leadMs));
    if (j < 0) return "mouth_MBP";
    return mouthShape(alignment.characters[j], rms / peak);
  });
  return { speech, mouths };
}
