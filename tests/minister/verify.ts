import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import puppeteer from "puppeteer-core";
import { falls, rise } from "../../scripts/minister.ts";
import { server } from "./serve.ts";

const executablePath = execFileSync(process.execPath, [
  "node_modules/hyperframes/bin/hyperframes.mjs", "browser", "path",
], { encoding: "utf8", env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1" } }).trim();
const browser = await puppeteer.launch({ executablePath, headless: "shell" });
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const base = `http://127.0.0.1:${address.port}`;
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(String(error)));
  await page.goto(base);
  await page.waitForSelector("canvas[data-frame]");
  const names = await page.$$eval("#list button", buttons => buttons.map(b => b.title));
  assert.equal(names.length, 13);
  await page.goto(`${base}/index.html`);
  await page.waitForSelector("#actor[data-frame]");
  const frames = [0, 20, 63, 68, 74, 85, 86, 96, 116, 117, 166, 299];
  const hashes = await page.evaluate(async list => {
    const canvas = document.querySelector<HTMLCanvasElement>("#actor");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) throw new Error("Keine Figur");
    const results: string[] = [];
    for (const f of list) {
      window.dispatchEvent(new CustomEvent("hf-seek", { detail: { time: f / 30 } }));
      if (canvas.dataset.frame !== String(f)) throw new Error(`Seek auf ${f} fehlgeschlagen`);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const digest = await crypto.subtle.digest("SHA-256", pixels.data);
      results.push(String(new Uint8Array(digest)));
    }
    return results;
  }, [...frames, ...frames.toReversed()]);
  assert.deepEqual(hashes.slice(0, frames.length), hashes.slice(frames.length).reverse());
  assert.notEqual(hashes[3], hashes[4]);
  assert.notEqual(hashes[4], hashes[9]);

  const result = await page.evaluate(async (names, variants, rise) => {
    const path = "/assets/load.js";
    const { load } = await import(path);
    const canvas = document.createElement("canvas");
    canvas.width = 2460;
    canvas.height = 1700;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Kein Canvas");
    const actor = await load(canvas);
    const still = () => canvas.toDataURL();
    const moving = names.filter(body => {
      actor.draw(0, { body });
      const first = still();
      actor.draw(Math.floor(actor.durations[body] / 2), { body });
      return first !== still();
    });
    const checkGround = (body: string, duration: number) => {
      if (actor.durations[body] !== duration) throw new Error(`Länge von ${body}`);
      for (let f = 0; f <= duration; f++) {
        actor.draw(f, { body });
        // Dunkle Kontur von Schuh oder Gesicht, ohne den grauen Schatten.
        const data = ctx.getImageData(0, 1580, canvas.width, 120).data;
        let i = data.length - 4;
        for (; i >= 0; i -= 4) {
          if (data[i + 3] > 170 && data[i] < 75 && data[i + 1] < 65) break;
        }
        const bottom = 1580 + Math.floor(i / 4 / canvas.width);
        if (bottom < 1590 || bottom > 1605) throw new Error(`${body} f${f} Boden bei ${bottom}`);
      }
    };
    checkGround("get_up", rise);
    const starts = new Set<string>();
    const impacts = new Set<string>();
    for (const [variant, { length, hit }] of Object.entries(variants)) {
      checkGround(variant, length);
      const options = { body: "explain", cues: [{ start: 30, variant }] };
      actor.draw(30, options);
      const original = still();
      actor.draw(36, options);
      starts.add(still());
      actor.draw(30 + hit, options);
      impacts.add(still());
      for (let f = hit; f < length; f++) {
        actor.draw(30 + f, { ...options, mouth: "talk" });
        const face = ctx.getImageData(1680, 1400, 210, 210).data;
        let nose = false;
        for (let i = 0; i < face.length; i += 4) {
          if (face[i + 3] < 200) continue;
          if (face[i] > 230 && face[i + 1] > 230 && face[i + 2] > 230) {
            throw new Error(`${variant} f${f} Augen beim Aufprall sichtbar`);
          }
          const x = (i / 4) % 210;
          const y = Math.floor(i / 4 / 210);
          if (x > 44 && x < 82 && y >= 194 && y <= 198 && face[i] < 60) nose = true;
        }
        if (!nose) throw new Error(`${variant} f${f} Nase ohne Bodenkontakt`);
      }
      actor.draw(30 + length + rise, options);
      if (original !== still()) throw new Error(`Abweichende Rückkehr aus ${variant}`);
    }
    return { moving, variants: starts.size, impacts: impacts.size };
  }, names, falls, rise);
  assert.deepEqual(result.moving, names);
  assert.equal(result.variants, 4);
  assert.equal(result.impacts, 1);
  assert.deepEqual(errors, []);
  console.log("13 Bewegungen, 4 Stürze, Bodenkontakt, Rückkehr und 12 bildgleiche Zeitsprünge geprüft.");
} finally {
  server.close();
  await browser.close();
}
