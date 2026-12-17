import type { Artboard } from "@rive-app/canvas-advanced";

export const stepLength = 246;
export const stepFrames = 18;

export function ease(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

// Ruhepositionen und Segmentlängen des freigegebenen Rigs (Artboard-Pixel).
const legs = {
  L: { thigh: Math.hypot(14, 245), shin: Math.hypot(38, 190), x: -24, angle: 1.88328789 },
  R: { thigh: Math.hypot(5, 245), shin: Math.hypot(43, 190), x: 38, angle: 1.21034074 },
};

export function walkAt(body: number, steps: number) {
  if (!Number.isInteger(steps) || steps < 2 || !Number.isInteger(body)) throw new RangeError("Ungültiger Gang");
  const time = Math.max(0, Math.min(steps, body / stepFrames));
  const i = Math.min(steps - 1, Math.floor(time));
  const u = time - i;
  const weight = ease(Math.min(time, steps - time));
  const distance = stepLength * (i === 0 ? u ** 2 / 2 :
    i === steps - 1 ? i - (1 - u) ** 2 / 2 : time - 0.5);
  const phase = Math.PI * time;
  const sink = weight * (38 - 26 * Math.sin(phase) ** 2 + 3 * Math.sin(phase));
  const support = i % 2 ? "R" : "L";

  function solve(side: keyof typeof legs) {
    const { thigh, shin, angle, x } = legs[side];
    // Nur der freie Fuß wechselt den Anker. Am Anfang und Ende schließen beide auf.
    const anchor = (n: number) => n <= 0 || n >= steps - 1
      ? Math.min(steps - 1, Math.max(0, n)) * stepLength + x
      : n * stepLength;
    const planted = side === support;
    const worldX = planted ? anchor(i) : anchor(i - 1) + (anchor(i + 1) - anchor(i - 1)) * ease(u);
    const lift = planted ? 0 : (side === "R" ? 91 : 67) * Math.sin(Math.PI * u) ** 2;
    const dx = worldX - distance;
    const dy = 435 - sink - lift;
    const cosine = (dx * dx + dy * dy - thigh * thigh - shin * shin) / (2 * thigh * shin);
    // Das rechte Knie steht in Ruhe leicht nach innen. Nur im freien Schritt umbeugen.
    const bend = side === "R" && !planted ? ease(Math.min(time, steps - time) * 4) : 1;
    const knee = Math.acos(Math.max(-1, Math.min(1, cosine))) * (2 * bend - 1);
    const hip = Math.atan2(dy, dx) - Math.atan2(shin * Math.sin(knee), thigh + shin * Math.cos(knee));
    return { hip, knee, ankle: angle - hip - knee };
  }
  return { distance, weight, sink, phase, support, L: solve("L"), R: solve("R") };
}

export type Walk = ReturnType<typeof walkAt>;

export function move(board: Artboard, walk: Walk, gesture: boolean) {
  const { weight, phase, sink } = walk;
  if (!weight) return;
  const swing = Math.cos(phase) * weight;
  board.node("Schwerpunkt").y += sink;
  board.node("Bodenschatten").y -= sink;
  board.transformComponent("Wirbelsaeule").rotation += 0.085 * weight + 0.035 * swing;
  board.transformComponent("Halsgelenk").rotation -= 0.07 * weight + 0.055 * Math.cos(phase - 0.7) * weight;
  board.transformComponent("Binder Pendel").rotation += 0.12 * Math.sin(phase) * weight;
  if (!gesture) board.transformComponent("Schulter R").rotation -= swing * 0.34;
  board.transformComponent("L · Schulter L").rotation -= swing * 0.38;
  for (const side of ["L", "R"] as const) {
    const { hip, knee, ankle } = walk[side];
    board.transformComponent(`Huefte ${side}`).rotation = hip;
    board.transformComponent(`Knie ${side}`).rotation = knee;
    board.transformComponent(`Knochel ${side}`).rotation = ankle;
  }
}
