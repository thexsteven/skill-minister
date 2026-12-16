import assert from "node:assert/strict";
import { test } from "node:test";
import smoke from "../episodes/EP-0000/episode.json" with { type: "json" };
import { episode, validateEpisode } from "../scripts/episode.ts";

const directory = "episodes/EP-0000";
const idea = {
  ...smoke,
  id: "EP-0001",
  format: "short",
  status: "idea",
  platforms: ["youtube"],
  scenes: [],
};
const published = {
  ...idea,
  status: "published",
  publishedOn: "2026-03-01",
  scenes: smoke.scenes,
  sources: [{ title: "HyperFrames", url: "https://hyperframes.heygen.com/" }],
  review: { facts: true, rights: true, technical: true, creative: true },
};

test("Technische Episode referenziert vorhandene Dateien", () => {
  assert.deepEqual(validateEpisode(directory, smoke), smoke);
});

test("Ideen brauchen noch keine Szene, Renderaufträge schon", () => {
  assert.ok(episode.safeParse(idea).success);
  assert.throws(() => episode.parse({ ...idea, status: "rendering" }));
});

test("Falsche IDs, Plattformen, Quellen und unbekannte Felder scheitern", () => {
  for (const change of [
    { id: "EP-1" },
    { platforms: [] },
    { platforms: ["other"] },
    { sources: [{ title: "Quelle", url: "kein Link" }] },
    { typo: true },
    { language: "" },
    { title: " " },
    { status: "done" },
  ]) {
    assert.throws(() => episode.parse({ ...idea, ...change }));
  }
  assert.throws(() => validateEpisode(directory, idea), /Episoden-ID/);
});

test("Nur vollständig geprüfte Produktionen mit gültigem Datum gelten als veröffentlicht", () => {
  assert.ok(episode.safeParse(published).success);
  for (const change of [
    { publishedOn: null },
    { publishedOn: "2026-02-29" },
    { review: { ...published.review, creative: false } },
    { status: "review" },
    { id: "EP-0000", format: "test", platforms: [] },
  ]) {
    assert.throws(() => episode.parse({ ...published, ...change }));
  }
});

test("Fehlende Szenen und Assets sowie Pfade außerhalb der Episode scheitern", () => {
  const scene = smoke.scenes[0];
  for (const change of [
    { file: "scenes/missing.html" },
    { assets: ["missing.svg"] },
    { assets: ["../secret.txt"] },
    { assets: ["C:\\secret.txt"] },
  ]) {
    const scenes = [{ ...scene, ...change }];
    assert.throws(() => validateEpisode(directory, { ...smoke, scenes }));
  }
});
