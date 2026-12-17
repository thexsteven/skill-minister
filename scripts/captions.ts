import type { readTake } from "./elevenlabs-timing.ts";

type Timing = ReturnType<typeof readTake>["timing"];
type Cue = Timing["words"][number] & { review: string[] };

// Lesbarkeitsgrenzen für den 640 × 360-Test, keine Vorgaben für die Marke.
const lineLength = 32;
const pauseMs = 300;

export function captions({ words, durationMs, reviewText }: Pick<Timing, "words" | "durationMs" | "reviewText">): Cue[] {
  const cues: Cue[] = [];
  for (const word of words) {
    const previous = cues.at(-1);
    if (
      !Number.isInteger(word.startMs) ||
      !Number.isInteger(word.endMs) ||
      word.startMs < (previous?.endMs ?? 0) ||
      word.endMs <= word.startMs ||
      word.endMs > durationMs ||
      !/^\S+$/u.test(word.text)
    ) {
      throw new Error("Ungültiges Wort oder Zeitfenster.");
    }
    if (previous && word.startMs - previous.endMs < pauseMs && !/[.!?]$/u.test(previous.text)) {
      const lines = previous.text.split("\n");
      const fits = [...(`${lines.at(-1)} ${word.text}`)].length <= lineLength;
      if (fits || lines.length === 1) {
        previous.text += (fits ? " " : "\n") + word.text;
        previous.endMs = word.endMs;
        continue;
      }
    }
    cues.push({ ...word, review: [] });
  }

  for (const cue of cues) {
    if (reviewText) cue.review.push("Original und Aussprache abgleichen");
    if (cue.text.split("\n").some((line) => [...line].length > lineLength)) {
      cue.review.push("Wort zu lang");
    }
    if (cue.endMs - cue.startMs < Math.max(500, [...cue.text].length * 60)) {
      cue.review.push("Lesedauer prüfen");
    }
  }
  return cues;
}

function timestamp(ms: number) {
  const fields = [
    Math.floor(ms / 3600000),
    Math.floor(ms / 60000) % 60,
    Math.floor(ms / 1000) % 60,
  ];
  return (
    fields.map((field) => String(field).padStart(2, "0")).join(":") +
    "," +
    String(ms % 1000).padStart(3, "0")
  );
}

export function toSrt(cues: Cue[]) {
  return cues
    .map(
      ({ startMs, endMs, text }, index) =>
        `${index + 1}\n${timestamp(startMs)} --> ${timestamp(endMs)}\n${text}\n`,
    )
    .join("\n");
}
