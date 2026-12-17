import assert from "node:assert/strict";
import { test } from "node:test";
import { trackingCamera } from "../scripts/camera.ts";
import { end, poseAt, type Fall } from "../scripts/minister.ts";
import { stepFrames, stepLength, walkAt } from "../scripts/walk.ts";

test("Vorwärtskinematik hält den Standfuß bis zur Übergabe am selben Bodenpunkt", () => {
  for (const steps of [2, 5, 12, 28]) {
    for (let i = 0; i < steps; i++) {
      const side = i % 2 ? "R" : "L";
      const [a, b] = side === "L" ? [245.399674, 193.762742] : [245.051015, 194.805031];
      let anchor: number | undefined;
      for (let j = 0; j <= stepFrames; j++) {
        const pose = walkAt(i * stepFrames + j, steps);
        const { hip, knee, ankle } = pose[side];
        const x = pose.distance + a * Math.cos(hip) + b * Math.cos(hip + knee);
        const y = pose.sink + a * Math.sin(hip) + b * Math.sin(hip + knee);
        anchor ??= x;
        assert.ok(Math.abs(x - anchor) < 0.001 && Math.abs(y - 435) < 0.001);
        assert.ok(Math.abs(hip + knee + ankle - (side === "L" ? 1.88328789 : 1.21034074)) < 1e-6);
      }
    }
    assert.equal(walkAt(steps * stepFrames, steps).distance, (steps - 1) * stepLength);
  }
  assert.throws(() => walkAt(0, 1), RangeError);
  assert.throws(() => walkAt(0.1, 5), RangeError);
});

test("Sturz hält die Schrittphase bis zur Rückkehr fest", () => {
  const cue: Fall = { start: 63, variant: "minister_faceplant" };
  for (let f = cue.start; f <= end(cue); f++) {
    assert.deepEqual(walkAt(poseAt(f, [cue]).body, 12), walkAt(63, 12));
  }
  assert.equal(poseAt(end(cue) + 1, [cue]).body, 64);
});

test("Tracking, Schwenk und Zoom bleiben unabhängig von der Abspielrichtung", () => {
  const camera = trackingCamera([[10, 0, 480, 1], [70, 260, 440, 2]]);
  assert.equal(camera(71, 2).x, 262);
  assert.equal(camera(40, 100).x, 230);
  assert.equal(camera(40, 100).y, 460);
  assert.equal(camera(40, 100).zoom, 1.5);
  assert.equal(camera(0, 2).zoom, 1);
  assert.throws(() => trackingCamera([]), RangeError);
  assert.throws(() => trackingCamera([[10, 0, 0, 0]]), RangeError);
  assert.throws(() => trackingCamera([[0, 0, 0, 1], [0, 15, 20, 2]]), RangeError);
});
