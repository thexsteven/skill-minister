import type { Rule } from "./pronunciation.ts";
import { cached, segmentKey, type Take } from "./voice.ts";

export type Replacement = { startMs: number; endMs: number; take: Take };

export function sentences(text: string) {
  const segmenter = new Intl.Segmenter("de", { granularity: "sentence" });
  return Array.from(segmenter.segment(text), s => ({ text: s.segment.trimEnd(), index: s.index }));
}

// Vollaufnahmen behalten ihre Satzfenster. Eine geänderte Aussprache kostet nur den betroffenen Satz.
export function changes(base: Take, script: string, rules: Rule[]) {
  const before = sentences(base.text);
  const after = sentences(script);
  if (before.length !== after.length) throw new Error("Satzanzahl verändert. Schnitt neu planen.");
  return before.flatMap(({ text, index }, i) => {
    const next = after[i].text;
    const key = segmentKey(next, rules);
    if (key === segmentKey(text, base.rules ?? [], base.stability)) return [];
    const start = Array.from(base.text.slice(0, index)).length;
    const end = start + Array.from(text).length - 1;
    const startMs = Math.round(base.alignment.character_start_times_seconds[start] * 1000);
    const endMs = Math.round(base.alignment.character_end_times_seconds[end] * 1000);
    if (!(endMs > startMs)) throw new Error("Ungültiges Zeitfenster");
    return [{ text: next, key, startMs, endMs }];
  });
}

export function replacements(base: Take, script: string, rules: Rule[]): Replacement[] {
  return changes(base, script, rules).map(({ text, key, startMs, endMs }) => {
    const take = cached(key);
    if (!take || take.text !== text) throw new Error(`Aktuelle Aufnahme fehlt für „${text}“`);
    return { startMs, endMs, take };
  });
}
