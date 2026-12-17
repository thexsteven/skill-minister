import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { words } from "../scripts/elevenlabs-timing.ts";
import { narration } from "../scripts/narration.ts";
import { library, locator, readLibrary, rulesFor, sync } from "../scripts/pronunciation.ts";
import { changes } from "../scripts/segments.ts";
import { originalAlignment, pronunciation, segmentKey, synthesize, voice } from "../scripts/voice.ts";
import { fixture, script } from "./fixtures/short-take.ts";
import { serve } from "./minister/serve.ts";

const mqtt = { term: "MQTT", alias: "Emm Kju Tii Tii" };
const rules = [mqtt, { term: "HTTP", alias: "H" }, { term: "HTTPS", alias: "S" },
  { term: "Reverse Proxy", alias: "R" }, { term: "Proxy", alias: "P" }];

function alignment(s: string) {
  const characters = [...s];
  return { characters, character_start_times_seconds: characters.map((_, i) => i / 10),
    character_end_times_seconds: characters.map((_, i) => (i + 1) / 10) };
}

test("Bibliothek validieren und ausschließlich freigegebene Varianten übernehmen", () => {
  const data = readLibrary();
  assert.ok(data.some(e => e.term === "MQTT"));
  const item = { ...data[0], variants: [{ alias: "A", status: "approved" }, { alias: "B", status: "tested" }] };
  assert.deepEqual(rulesFor(library.parse([item])), [{ term: item.term, alias: "A" }]);
  assert.throws(() => library.parse([item, item]));
  assert.throws(() => library.parse([{ ...item, variants: item.variants.map(v => ({ ...v, status: "approved" })) }]));
  assert.throws(() => library.parse([{ ...item, term: "  " }]));
  assert.throws(() => library.parse([{ ...item, variants: [{ alias: "[loud]", status: "draft" }] }]));
});

test("Längste Fachbegriffe, Wortgrenzen, Interpunktion, RegExp-Zeichen und Regieanweisungen", () => {
  const text = "[MQTT] HTTPS HTTP HTTPServer Reverse Proxy, MQTT-Test, mqtt ÖMQTT C++.";
  assert.equal(pronunciation(text, [...rules, { term: "C++", alias: "Plus" }]).spoken,
    "[MQTT] S H HTTPServer R, Emm Kju Tii Tii-Test, mqtt ÖMQTT Plus.");
});

test("Zeitmarken eines mehrteiligen Alias auf die unveränderte Schreibweise zurückführen", () => {
  const s = "Über MQTT geht MQTT.";
  const { parts, spoken } = pronunciation(s, rules);
  const a = originalAlignment(parts, alignment(spoken));
  assert.equal(a.characters.join(""), s);
  const result = words(a, 10000);
  assert.deepEqual(result.map(w => w.text), ["Über", "MQTT", "geht", "MQTT."]);
  assert.equal(result[1].startMs, 500);
  assert.equal(result[1].endMs, 500 + mqtt.alias.length * 100);
  assert.throws(() => originalAlignment(parts, alignment("falsch")));
});

test("Cache und Schnitt ändern nur den betroffenen Satz", () => {
  const base = { ...fixture, text: script, voice };
  const changed = [{ term: "Zwei", alias: "Zwo" }];
  assert.deepEqual(changes(base, script, rules), []);
  const plan = changes(base, script, changed);
  assert.equal(plan.length, 1);
  assert.deepEqual(plan[0], { text: "Zwei.", startMs: 2200, endMs: 2800, key: segmentKey("Zwei.", changed) });
  assert.deepEqual(changes({ ...base, rules: changed }, script, changed), []);
  assert.equal(changes({ ...base, rules: changed }, script, [])[0].text, "Zwei.");
  assert.equal(segmentKey("HTTP", rules), segmentKey("HTTP", rules.slice(1)));
  assert.notEqual(segmentKey("MQTT", rules), segmentKey("MQTT", []));
  assert.notEqual(segmentKey("MQTT", rules), segmentKey("MQTT", rules, 1));
  assert.throws(() => changes(base, "Eins.", rules));
});

function sandbox(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "minister-voice-"));
  const cwd = process.cwd();
  process.chdir(dir);
  t.after(() => {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  });
  writeFileSync(".env", "ELEVENLABS_API_KEY=offline-test");
}

test("Offizielle Alias-Regeln synchronisieren, Version pinnen, bei fehlendem Recht lokal ersetzen", async t => {
  sandbox(t);
  const requests: Record<string, unknown>[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    requests.push(body);
    if (url.endsWith("add-from-rules")) return Response.json({ id: "dict", version_id: "v1" });
    if (body.pronunciation_dictionary_locators) {
      return Response.json({ detail: { status: "missing_permissions" } }, { status: 401 });
    }
    return Response.json({ audio_base64: "AAAA", alignment: alignment(body.text) });
  });
  await sync([mqtt]);
  await sync([mqtt]);
  assert.equal(requests.length, 1);
  assert.deepEqual(requests[0].rules, [{ type: "alias", string_to_replace: "MQTT", alias: mqtt.alias }]);
  assert.equal(locator(rules), undefined);
  const take = await synthesize("Über MQTT.", 0.5, [mqtt]);
  assert.deepEqual(requests[1].pronunciation_dictionary_locators,
    [{ pronunciation_dictionary_id: "dict", version_id: "v1" }]);
  assert.equal(requests[1].text, "Über MQTT.");
  assert.equal(requests[2].text, "Über Emm Kju Tii Tii.");
  assert.equal(take.spoken?.characters.join(""), requests[2].text);
  assert.equal(take.alignment.characters.join(""), take.text);
  await synthesize(take.text, 0.5, rules);
  assert.equal(requests.length, 3);
});

test("Sprachschnitt erhält die Umgebung, schreibt Originaltext und steuert den Mund über den Alias", t => {
  sandbox(t);
  mkdirSync("assets");
  function tone(seconds: number, hz: number) {
    return execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
      `sine=f=${hz}:d=${seconds}`, "-f", "mp3", "pipe:1"]).toString("base64");
  }
  const base = { voice, text: script, alignment: fixture.alignment, audio_base64: tone(3, 440) };
  const sample = { voice, text: "MQTT", alignment: alignment("MQTT"), spoken: alignment("AAAA"),
    audio_base64: tone(0.4, 660) };
  const read = () => readFileSync("assets/voice.wav");
  const old = narration(".", base, 4, 0);
  const before = read();
  const updated = narration(".", base, 4, 0, [{ startMs: 2200, endMs: 2800, take: sample }]);
  const after = read();
  const start = after.length - (4000 - 2200) * 96;
  assert.deepEqual(after.subarray(0, start), before.subarray(0, start));
  assert.deepEqual(after.subarray(-1200 * 96), before.subarray(-1200 * 96));
  assert.notDeepEqual(after.subarray(start, start + 57600), before.subarray(start, start + 57600));
  assert.deepEqual(old.mouths.slice(0, 66), updated.mouths.slice(0, 66));
  assert.equal(updated.mouths[74], "mouth_AA");
  const text = readFileSync("assets/voice.vtt", "utf8");
  assert.match(text, /MQTT/);
  assert.doesNotMatch(text, /AAAA|Zwei/);
  assert.throws(() => narration(".", base, 4, 0, [{ startMs: 2200, endMs: 2400, take: sample }]), /länger/);
  assert.deepEqual(read(), after);
});

test("Playground speichert Varianten, sperrt fremde Zugriffe und verlangt passende Hörprobe", async t => {
  sandbox(t);
  const file = "library.json";
  writeFileSync(file, "[]");
  const server = serve("dist/minister", file);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => { server.close(); });
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const origin = `http://127.0.0.1:${address.port}`;
  const url = `${origin}/api/pronunciation`;
  const local = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ audio_base64: "AAAA", alignment: alignment(mqtt.alias) }));
  let { revision } = await (await local(url)).json();
  const post = (body: object, from = origin) => local(url, {
    method: "POST", headers: { origin: from, "Content-Type": "application/json" },
    body: JSON.stringify({ revision, ...body }),
  });
  const data = { term: "MQTT", language: "en-US", pronunciation: "em cue tee tee",
    variants: [{ alias: mqtt.alias, status: "approved" }] };
  const save = { action: "save", term: null, entry: data };
  assert.equal((await post(save, "https://example.org")).status, 403);
  const saved = await (await post(save)).json();
  assert.equal(saved.entries[0].variants[0].status, "draft");
  assert.equal((await post(save)).status, 409);
  revision = saved.revision;
  const sample = { ...mqtt, text: "MQTT" };
  assert.equal((await post({ action: "approve", ...sample })).status, 409);
  assert.equal((await post({ action: "listen", ...sample, text: "MQTTx" })).status, 400);
  const preview = await (await post({ action: "listen", ...sample })).json();
  revision = preview.revision;
  assert.equal(preview.entries[0].variants[0].status, "tested");
  const ok = await (await post({ action: "approve", ...sample, key: preview.key })).json();
  assert.deepEqual(rulesFor(readLibrary(file)), [mqtt]);
  revision = ok.revision;
  data.variants[0].alias = "andere Fassung";
  assert.equal((await post({ ...save, term: "MQTT" })).status, 200);
  assert.deepEqual(rulesFor(readLibrary(file)), []);
});
