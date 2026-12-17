import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import puppeteer from "puppeteer-core";
import { serve } from "../../tests/minister/serve.ts";
import { impact, end, type Fall } from "../../scripts/minister.ts";

const output = "exports/EP-0002";
const src = "episodes/EP-0002";
const timing: { frames: number; cues: Fall[]; start: Record<string, number> } = JSON.parse(
  readFileSync(output + "/timing.json", "utf8"),
);
assert.equal(timing.frames, 7500);
assert.deepEqual(timing.cues.map(impact), [540, 2082, 4728, 6399]);
const voice = readFileSync("dist/EP-0002/assets/voice.wav");
const pilot = readFileSync("dist/pilot/assets/voice.wav");
assert.deepEqual(voice.subarray(-7500 * 3200, -6255 * 3200), pilot.subarray(-1245 * 3200));
for (const cue of timing.cues) {
  const first = impact(cue);
  const samples = voice.subarray((first - 7500) * 3200, (first + 6 - 7500) * 3200);
  assert.ok(
    samples.some(x => x),
    "Leerer Sprachabschnitt",
  );
}
const chapters: { text: string }[] = JSON.parse(readFileSync(src + "/chapters.json", "utf8"));
const script = [readFileSync(src + "/script.md", "utf8").trim(), ...chapters.map(c => c.text)]
  .join(" ")
  .replace(/\[[^\]]+\] /g, "");
let previous = 0;
const cues = readFileSync(output + "/EP-0002.srt", "utf8")
  .trim()
  .split("\n\n");
const text = cues
  .map((s, i) => {
    const [n, h, ...lines] = s.split("\n");
    assert.equal(Number(n), i + 1);
    const [a, b] = h.split(" --> ").map(v => Date.parse("1970-01-01T" + v.replace(",", ".") + "Z"));
    assert.ok(a >= previous && b <= 250000 && b - a >= 800, h);
    previous = b;
    assert.ok(lines.length <= 2 && lines.every(l => l.length <= 36));
    return lines.join(" ");
  })
  .join(" ");
assert.equal(text, script);
const example = (raw: string) => Number.isFinite(JSON.parse(raw).temp_C);
assert.equal(example('{"temp_C":87}'), true);
assert.equal(example('{"temp_C":"ziemlich warm"}'), false);
const executablePath = execFileSync(
  process.execPath,
  ["node_modules/hyperframes/bin/hyperframes.mjs", "browser", "path"],
  { encoding: "utf8", env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1" } },
).trim();
const browser = await puppeteer.launch({ executablePath, headless: "shell" });
const server = serve("dist/EP-0002");
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", err => errors.push(String(err)));
  await page.goto("http://127.0.0.1:" + address.port + "/index.html");
  await page.waitForSelector("#world[data-frame]", { timeout: 60000 });
  const keys = [
    ...Object.values(timing.start),
    1244,
    7499,
    3901,
    7180,
    ...timing.cues.flatMap(c => [c.start, impact(c), end(c)]),
  ].sort((a, b) => a - b);
  const frames = await page.evaluate(
    async list => {
      const canvas = document.querySelector<HTMLCanvasElement>("#world");
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) throw new Error("Canvas fehlt");
      const hashes = [];
      for (const f of list) {
        window.dispatchEvent(new CustomEvent("hf-seek", { detail: { time: f / 30 } }));
        if (canvas.dataset.frame !== String(f)) throw new Error("Seek " + f);
        const hash = await crypto.subtle.digest("SHA-256", ctx.getImageData(0, 0, 1920, 1080).data);
        hashes.push(String(new Uint8Array(hash)));
      }
      return hashes;
    },
    [...keys, ...keys.toReversed()],
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(frames.slice(0, keys.length), frames.slice(keys.length).reverse());
  console.log(keys.length, "Bildpaare pixelgleich,", cues.length, "Untertitel textgleich.");
} finally {
  server.close();
  await browser.close();
}
