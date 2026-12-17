import type { LinearAnimationInstance, RiveCanvas } from "@rive-app/canvas-advanced";
import { move, type Walk } from "./walk.ts";

export const fps = 30;

export function mouthShape(letter: string, level: number) {
  if (level < 0.035 || /[mbp]/i.test(letter)) return "mouth_MBP";
  if (/[ouöü]/i.test(letter)) return "mouth_OH";
  if (/[aä]/i.test(letter)) return "mouth_AA";
  return "mouth_EE";
}

export const falls = {
  minister_faceplant: { hit: 11, length: 23 },
  faceplant_trip: { hit: 18, length: 34 },
  faceplant_slide: { hit: 20, length: 28 },
  faceplant_fold: { hit: 14, length: 33 },
} as const;
export type Variant = keyof typeof falls;
export type Fall = { start: number; variant: Variant };
export const rise = 31;
export const impact = (cue: Fall) => cue.start + falls[cue.variant].hit;
export const end = (cue: Fall) => cue.start + falls[cue.variant].length + rise;

export function planFalls(frames: number, seed: number, count = 3, gap = 90): Fall[] {
  if (![frames, seed, count, gap].every(Number.isSafeInteger) ||
    count < 3 || count > 5 || gap < 0) throw new RangeError("Ungültiger Sturzplan");
  let state = seed >>> 0;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const variants = Object.keys(falls) as Variant[];
  const result: Fall[] = [];
  for (let i = 0; i < count; i++) {
    const choices = variants.filter(v => v !== result.at(-1)?.variant);
    result.push({ start: 0, variant: choices[Math.floor(random() * choices.length)] });
  }
  // Anlauf und Nachlauf je eine Sekunde, dann die freie Zeit ungleich verteilen.
  const available = frames - 2 * fps - (count - 1) * gap - result.reduce((s, f) => s + end(f), 0);
  if (available < fps * count) throw new RangeError("Zu wenig Platz für unregelmäßige Stürze");
  const weights = Array.from({ length: count + 1 }, () => 0.1 + random() ** 2);
  for (let i = 2; i < count; i++) {
    if (Math.abs(weights[i] - weights[i - 1]) < 0.35) {
      weights[i] = weights[i - 1] > 0.6 ? 0.1 : 1.1;
    }
  }
  const total = weights.reduce((s, w) => s + w, 0);
  let cursor = fps;
  for (const [i, cue] of result.entries()) {
    cue.start = cursor + Math.floor(available * weights[i] / total);
    cursor = end(cue) + gap;
  }
  return result;
}

// Nur die Körperzeit pausiert. Die Zeit der Tonspur bleibt absolut.
export function poseAt(frame: number, cues: Fall[]) {
  if (!Number.isSafeInteger(frame) || frame < 0) throw new RangeError("Ungültiger Frame");
  let paused = 0;
  let next = 0;
  for (const cue of cues) {
    if (!Number.isSafeInteger(cue.start) || cue.start < next || !Object.hasOwn(falls, cue.variant)) {
      throw new RangeError("Ungültiger oder überlappender Sturz");
    }
    next = end(cue);
    if (frame < cue.start) break;
    if (frame < next) {
      const t = frame - cue.start;
      const duration = falls[cue.variant].length;
      return {
        body: cue.start - paused,
        action: t < duration ? cue.variant : "get_up",
        local: t < duration ? t : t - duration,
        weight: Math.min(1, t / 3, (next - frame) / 4),
      };
    }
    paused += next - cue.start;
  }
  return { body: frame - paused, action: "", local: 0, weight: 0 };
}

type Options = {
  walk?: Walk;
  gaze?: { x: number; y: number };
  body?: string;
  offset?: number;
  expression?: string;
  mouth?: string;
  blink?: number;
  cues?: Fall[];
};

export async function createMinister(canvas: HTMLCanvasElement, rive: RiveCanvas, bytes: Uint8Array) {
  const file = await rive.load(bytes, undefined, false);
  const board = file.defaultArtboard();
  const renderer = rive.makeRenderer(canvas);
  const clips = new Map<string, LinearAnimationInstance>();
  const durations: Record<string, number> = {};
  const loops = new Set<string>();
  for (let i = 0; i < board.animationCount(); i++) {
    // Canvas Advanced 2.60 liefert die Metadaten auf der Timeline selbst.
    const data = board.animationByIndex(i);
    const duration = Reflect.get(data, "duration");
    if (!Number.isInteger(duration) || Reflect.get(data, "fps") !== fps) {
      throw new Error(`Ungültiges Zeitraster für ${data.name}`);
    }
    durations[data.name] = duration;
    if (data.loopValue === 1) loops.add(data.name);
    clips.set(data.name, new rive.LinearAnimationInstance(data, board));
  }
  function apply(name: string, frame: number, mix = 1) {
    const clip = clips.get(name);
    if (!clip) throw new Error(`Unbekannte Animation: ${name}`);
    const local = loops.has(name) ? frame % durations[name] : Math.min(frame, durations[name]);
    clip.time = local / fps;
    clip.advance(0);
    clip.apply(mix);
  }
  function draw(frame: number, { body, offset = 0, expression, mouth, blink, cues = [], walk, gaze }: Options = {}) {
    const pose = poseAt(frame, cues);
    if (!Number.isSafeInteger(offset) || offset < 0 || offset > pose.body) throw new RangeError("Ungültiger Start");
    apply("neutral", 0);
    apply("clear", 0);
    if (body) apply(body, pose.body - offset);
    if (expression) apply(expression, frame);
    if (walk) move(board, walk, !!body && body !== "idle");
    if (gaze) {
      for (const name of ["Pupille_links", "Pupille_rechts"]) {
        const pupil = board.node(name);
        pupil.x += 10 * gaze.x;
        pupil.y += 8 * gaze.y;
      }
      board.transformComponent("Halsgelenk").rotation += 0.1 * gaze.y;
    }
    if (pose.action) apply(pose.action, pose.local, pose.weight);
    if (mouth) apply(mouth, frame);
    if (blink !== undefined && blink >= 0 && blink < 10) apply("blink", blink);
    board.advance(0);
    renderer.clear();
    board.draw(renderer);
    rive.resolveAnimationFrame();
    canvas.dataset.frame = String(frame);
  }
  function dispose() {
    for (const clip of clips.values()) clip.delete();
    board.delete();
    file.unref();
    renderer.delete();
  }
  return { draw, durations, dispose };
}
