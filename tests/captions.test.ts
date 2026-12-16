import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { captions, toSrt } from "../scripts/captions.ts";
import { readTake } from "../scripts/elevenlabs-timing.ts";
import { fixture, script } from "./fixtures/short-take.ts";

const { timing } = readTake(fixture, script);

function roundTrip(srt: string) {
  const result = execFileSync(
    "ffmpeg",
    ["-v", "error", "-f", "srt", "-i", "pipe:0", "-f", "srt", "pipe:1"],
    { input: srt, encoding: "utf8" },
  );
  assert.equal(result.replaceAll("\r\n", "\n").trimEnd(), srt.trimEnd());
}

test("SRT enthält beide Wortfenster exakt und lässt die Pause frei", () => {
  const cues = captions(timing);
  assert.deepEqual(
    cues.map((cue) => cue.review),
    [[], []],
  );
  const srt = toSrt(cues);
  assert.equal(
    srt,
    `1
00:00:00,500 --> 00:00:01,100
Eins.

2
00:00:02,200 --> 00:00:02,800
Zwei.
`,
  );
  roundTrip(srt);
});

test("Umlaute, Interpunktion und Zahl bleiben sichtbar, die Normalisierung erfordert Sichtung", () => {
  const align = (text: string) => ({
    characters: [...text],
    character_start_times_seconds: [...text].map((_, i) => i / 10),
    character_end_times_seconds: [...text].map((_, i) => (i + 1) / 10),
  });
  const original = "Öl,  für 12!";
  const take = readTake(
    { ...fixture, alignment: align(original), normalized_alignment: align("Öl, für zwölf!") },
    original,
  );
  const cues = captions(take.timing);
  assert.equal(cues[0].text, "Öl, für 12!");
  assert.match(cues[0].review.join(), /Aussprache/);
  roundTrip(toSrt(cues));
});

test("Umbruch an Wortgrenzen, maximal zwei Zeilen und neue Gruppe bei Pause", () => {
  const tokens = ["a".repeat(22), "b".repeat(22), "c".repeat(22), "Pause"];
  const cues = captions({
    ...timing,
    words: tokens.map((text, i) => ({
      text,
      startMs: i === 3 ? 3400 : i * 1000,
      endMs: (i + 1) * 1000,
    })),
  });
  assert.deepEqual(
    cues.map((c) => c.text),
    [tokens.slice(0, 2).join("\n"), tokens[2], tokens[3]],
  );
  assert.deepEqual(
    cues.map((c) => [c.startMs, c.endMs]),
    [
      [0, 2000],
      [2000, 3000],
      [3400, 4000],
    ],
  );
  roundTrip(toSrt(cues));
});

test("Grenzüberschreitungen werden gemeldet, der Text bleibt vollständig", () => {
  const text = "Überlänge".repeat(5);
  const [cue] = captions({ ...timing, words: [{ text, startMs: 999, endMs: 1001 }] });
  assert.equal(cue.text, text);
  assert.deepEqual(cue.review, ["Wort zu lang", "Lesedauer prüfen"]);
  roundTrip(toSrt([cue]));
});

test("Keine überlappenden, leeren oder außerhalb liegenden Intervalle", () => {
  for (const [startMs, endMs] of [
    [-1, 10],
    [1099, 1300],
    [1111, 1111],
    [1200, 4001],
    [1200.5, 1600],
  ]) {
    assert.throws(
      () => captions({ ...timing, words: [timing.words[0], { text: "x", startMs, endMs }] }),
      /Zeitfenster/,
    );
  }
});
