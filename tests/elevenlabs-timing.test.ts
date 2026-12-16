import assert from "node:assert/strict";
import { test } from "node:test";
import { checkedTiming, readTake } from "../scripts/elevenlabs-timing.ts";

import { alignment, fixture, script, wav } from "./fixtures/short-take.ts";

test("Vier Sekunden WAV und zwei Wortspannen mit Sprechpause", (t) => {
  const { audio, timing } = readTake(fixture, script);
  assert.deepEqual(audio, wav);
  assert.equal(timing.durationMs, 4000);
  assert.deepEqual(timing.words, [
    { text: "Eins.", startMs: 500, endMs: 1100 },
    { text: "Zwei.", startMs: 2200, endMs: 2800 },
  ]);
  assert.equal(timing.reviewText, false);
  assert.deepEqual(readTake(fixture, script).timing, timing);
  t.diagnostic(`WAV SHA-256 ${timing.sha256}`);
});

test("20 Sekunden Sprachfenster überschreiten den Standardpuffer der FFmpeg-Pipe", () => {
  const longer = Buffer.alloc(44 + 20 * 48000 * 2);
  wav.copy(longer);
  longer.writeUInt32LE(longer.length - 8, 4);
  longer.writeUInt32LE(longer.length - 44, 40);
  const { timing } = readTake({ ...fixture, audio_base64: longer.toString("base64") }, script);
  assert.equal(timing.durationMs, 20000);
  assert.equal(timing.words.at(-1)?.endMs, 2800);
});

test("Original und normalisierte Zahl behalten getrennte Zeichenindizes", () => {
  const { timing } = readTake(
    {
      audio_base64: fixture.audio_base64,
      alignment: {
        characters: [..."12"],
        character_start_times_seconds: [0.5, 0.8],
        character_end_times_seconds: [0.8, 1.1],
      },
      normalized_alignment: {
        characters: [..."zwölf"],
        character_start_times_seconds: [0.5, 0.6, 0.7, 0.8, 1],
        character_end_times_seconds: [0.6, 0.7, 0.8, 1, 1.1],
      },
    },
    "12",
  );
  assert.deepEqual(timing.words, [{ text: "12", startMs: 500, endMs: 1100 }]);
  assert.deepEqual(timing.normalizedWords, [{ text: "zwölf", startMs: 500, endMs: 1100 }]);
  assert.equal(timing.reviewText, true);
});

test("Ein geändertes Sample macht die gespeicherten Zeiten ungültig", () => {
  const { audio, timing } = readTake({ ...fixture, normalized_alignment: null }, script);
  assert.equal(checkedTiming(audio, timing).normalizedWords, null);
  audio[audio.length - 1] ^= 1;
  assert.throws(() => checkedTiming(audio, timing), /Audio geändert/);
});

test("Fehlendes, falsch zugeordnetes oder inkonsistentes Alignment scheitert", () => {
  assert.throws(() => readTake({ ...fixture, alignment: null }, script), /alignment/);
  assert.throws(() => readTake(fixture, "Falsch"), /Skript/);
  const short = { ...alignment, character_end_times_seconds: [1] };
  assert.throws(() => readTake({ ...fixture, alignment: short }, script), /Arraylängen/);
  assert.throws(() => readTake({ ...fixture, normalized_alignment: short }, script), /Arraylängen/);
});

test("Rückläufe und Zeitmarken außerhalb des Audios werden abgelehnt", () => {
  for (const [index, time] of [
    [2, 0.4],
    [10, 4.1],
  ]) {
    const data = structuredClone(alignment);
    data.character_end_times_seconds[index] = time;
    assert.throws(() => readTake({ ...fixture, alignment: data }, script), /Ungültige Zeit/);
  }
});

test("Ungültiges Base64 und nicht dekodierbares Audio scheitern", () => {
  assert.throws(() => readTake({ ...fixture, audio_base64: "!" }, script), /audio_base64/);
  assert.throws(() => readTake({ ...fixture, audio_base64: "AAAA" }, script), /WAV-Audio/);
});
