import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { writeFileSync } from "node:fs";
import puppeteer from "puppeteer-core";
import { serve } from "./minister/serve.ts";

const executablePath = execFileSync(process.execPath, [
  "node_modules/hyperframes/bin/hyperframes.mjs", "browser", "path",
], { encoding: "utf8", env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1" } }).trim();
const browser = await puppeteer.launch({ executablePath, headless: "shell" });
const server = serve("dist/pilot");
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(String(error)));
  await page.goto(`http://127.0.0.1:${address.port}/index.html`);
  await page.waitForSelector("#world[data-frame]");
  const frames = [0, 27, 216, 259, 362, 480, 529, 538, 540, 558, 583, 628, 817, 930, 1101, 1244];
  const hashes = await page.evaluate(async list => {
    const canvas = document.querySelector<HTMLCanvasElement>("#world");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) throw new Error("Keine Welt");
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
  assert.equal(new Set(hashes).size, frames.length);
  const sheet = await page.evaluate(async () => {
    const path = "/assets/study.js";
    const { study } = await import(path);
    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const sheet = canvas.cloneNode() as HTMLCanvasElement;
    const ctx = sheet.getContext("2d");
    if (!ctx) throw new Error("Keine Zeichenfläche");
    for (const [i, frame] of [86, 180, 430, 530].entries()) {
      study(canvas, frame);
      ctx.drawImage(canvas, (i % 2) * 960, Math.floor(i / 2) * 540, 960, 540);
    }
    return sheet.toDataURL();
  });
  writeFileSync("exports/EP-0002/welt.png", Buffer.from(sheet.split(",")[1], "base64"));
  assert.deepEqual(errors, []);
  console.log("16 Bildpaare bei Vorwärts- und Rückwärtssprüngen pixelgleich.");
} finally {
  server.close();
  await browser.close();
}
