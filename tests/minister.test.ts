import assert from "node:assert/strict";
import test from "node:test";
import { end, falls, impact, mouthShape, planFalls, poseAt, rise, type Variant } from "../scripts/minister.ts";
import { voice, voiceTake } from "../scripts/voice.ts";
import { fixture, script } from "./fixtures/short-take.ts";

test("Sprachspur der Standardstimme mit passender Zeichenfolge verlangen", () => {
  const take = { ...fixture, text: script, voice };
  assert.ok(voiceTake.safeParse(take).success);
  assert.ok(!voiceTake.safeParse({ ...take, text: "Falscher Take" }).success);
  for (const key of ["id", "model_id", "language_code"]) {
    assert.ok(!voiceTake.safeParse({ ...take, voice: { ...voice, [key]: "falsch" } }).success);
  }
});

test("Mund folgt Lautgruppen und schließt bei Stille", () => {
  assert.equal(mouthShape("a", 0), "mouth_MBP");
  assert.equal(mouthShape("P", 1), "mouth_MBP");
  assert.equal(mouthShape("ü", 0.3), "mouth_OH");
  assert.equal(mouthShape("a", 0.6), "mouth_AA");
  assert.equal(mouthShape("i", 0.5), "mouth_EE");
});

test("Drei bis fünf reproduzierbare, ungleich verteilte Unterbrechungen", () => {
  for (const count of [3, 4, 5]) {
    const plan = planFalls(9600, 1702, count, 240);
    assert.deepEqual(plan, planFalls(9600, 1702, count, 240));
    assert.notDeepEqual(plan, planFalls(9600, 1703, count, 240));
    assert.equal(plan.length, count);
    assert.ok(plan[0].start >= 30 && end(plan[count - 1]) <= 9570);
    const gaps = new Set<number>();
    for (let i = 1; i < count; i++) {
      const gap = plan[i].start - end(plan[i - 1]);
      gaps.add(gap);
      assert.ok(gap >= 240);
      assert.notEqual(plan[i].variant, plan[i - 1].variant);
    }
    assert.ok(gaps.size > 1);
    assert.equal(poseAt(9600, plan).body, 9600 - plan.reduce((s, f) => s + end(f) - f.start, 0));
  }
});

test("Aufprall, Aufstehen und Rückkehr treffen das vorgesehene Bild", () => {
  for (const variant of Object.keys(falls) as Variant[]) {
    const cue = { start: 63, variant };
    const pose = (frame: number) => poseAt(frame, [cue]);
    assert.equal(pose(62).body, 62);
    assert.equal(pose(impact(cue)).action, variant);
    assert.equal(pose(impact(cue)).local, falls[variant].hit);
    assert.equal(pose(end(cue) - rise).action, "get_up");
    assert.equal(pose(end(cue) - 1).body, 63);
    assert.deepEqual(pose(end(cue)), poseAt(63, []));
    assert.equal(pose(end(cue) + 1).body, 64);
  }
});

test("Ungültige Sturzzahl, Bruchteile und zu kurze Episoden ablehnen", () => {
  for (const count of [2, 6, 3.5]) assert.throws(() => planFalls(9600, 9, count), RangeError);
  assert.throws(() => planFalls(200, 9), RangeError);
  assert.throws(() => planFalls(9600, 9, 3, -1), RangeError);
  assert.throws(() => poseAt(0.5, []), RangeError);
  const cue = { start: 20, variant: "faceplant_trip" } as const;
  assert.throws(() => poseAt(120, [cue, cue]), RangeError);
  assert.throws(() => poseAt(120, [{ ...cue, start: -1 }]), RangeError);
});
