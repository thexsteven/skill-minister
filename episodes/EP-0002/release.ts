import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import puppeteer from "puppeteer-core";
import { serve } from "../../tests/minister/serve.ts";

const out = "exports/EP-0002";
const tmp = ".cache/EP-0002/shorts";
mkdirSync(tmp, { recursive: true });
const clips = [
  { id: "mqtt", start: 0, end: 41.5, title: ["Eine Messung,", "zwei Kopien?"] },
  { id: "grafana", start: 114.4, end: 141.5, title: ["Was die Kurve", "verschweigt"] },
  { id: "docker", start: 141.5, end: 165.6, title: ["Container weg,", "Daten weg?"] },
];
const ms = (s: string) => {
  const [h, m, sec] = s.replace(",", ".").split(":").map(Number);
  return h * 3600 + m * 60 + sec;
};
const subs = readFileSync(out + "/EP-0002.srt", "utf8")
  .trim()
  .split("\n\n")
  .map(block => {
    const [, timing, ...lines] = block.split("\n");
    const [start, end] = timing.split(" --> ").map(ms);
    return { start, end, text: lines.join(" ") };
  });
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
  if (!address || typeof address === "string") throw new Error("Lokaler Port fehlt");
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:" + address.port + "/index.html");
  await page.waitForSelector("#world[data-frame]", { timeout: 60000 });
  const art = await page.evaluate(
    async ({ clips, subs }) => {
      const assets = "/assets/";
      const { workshop, cream, ink, dark, teal, steel, ice, red, gold }: typeof import("../../scripts/world.ts") =
        await import(assets + "world.js");
      const sprite = document.createElement("canvas");
      sprite.width = 2460;
      sprite.height = 1700;
      const actor = await (await import(assets + "load.js")).load(sprite);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas fehlt");
      const c = ctx;
      const { box, local, path, dot, label, pipe } = workshop(c);
      const images: Record<string, string> = {};
      const save = (id: string) => {
        images[id] = canvas.toDataURL().split(",")[1];
      };
      function init(w: number, h: number, bg: string) {
        canvas.width = w;
        canvas.height = h;
        c.lineJoin = c.lineCap = "round";
        box(0, 0, w, h, 0, bg, 0);
      }
      function word(value: string, x: number, y: number, width: number, size: number, color = cream, stroke = 0) {
        c.font = "700 " + size + "px Inter";
        c.textBaseline = "middle";
        c.textAlign = "center";
        if (stroke) {
          c.lineWidth = stroke;
          c.strokeStyle = ink;
          c.strokeText(value, x, y + 9, width);
          c.strokeText(value, x, y, width);
        }
        c.fillStyle = color;
        c.fillText(value, x, y, width);
      }
      function hero(x: number, y: number, scale: number, body: string, mouth: string) {
        actor.draw(28, { body, mouth, gaze: { x: 1, y: 0 } });
        c.drawImage(sprite, x - 778 * scale, y - 365 * scale, sprite.width * scale, sprite.height * scale);
      }
      function graph() {
        const p = [0, 197, 173, 68, 335, 116, 516, -29];
        for (let j = 0; j < 4; j++) path([-24, 5 + 66 * j, 550, 5 + j * 66], "#769397", 4);
        path(p, ink, 35);
        path(p, ice, 21);
        for (let i = 0; i < 8; i += 2) dot(p[i], p[i + 1], 28, i === 6 ? gold : cream, 8);
      }
      function envelope() {
        box(-235, -142, 470, 284, 25, gold, 12);
        path([-225, 124, 0, -13, 225, 124], ink, 9, paper);
        path([-222, -132, 0, 57, 222, -132], ink, 10, cream);
        local(
          69,
          43,
          () => {
            box(-150, -55, 300, 110, 15, red, 9);
            label("MQTT", 0, 0, 83, cream);
          },
          1,
          -0.12,
        );
      }
      const paper = "#ffe2a3";
      init(1280, 720, gold);
      for (let i = -1; i < 12; i++) path([277, 341, i * 254 - 850, 740, i * 254 - 709, 740], ink, 0, "#ffdf83");
      box(437, 70, 787, 575, 61, ink, 19);
      box(434, 53, 787, 575, 61, dark, 13);
      word("WER SAGT’S", 827, 159, 665, 117, cream);
      word("GRAFANA?", 827, 294, 676, 140, gold);
      local(603, 414, graph, 0.87);
      hero(234, 312, 1.02, "point_right", "mouth_EE");
      save("thumbnail-1");
      init(1280, 720, teal);
      for (let y = 0; y < 900; y += 134) path([0, y, 1280, y - 229], ink, 29, "");
      box(-18, 37, 1331, 642, 0, "#93e2ce", 12);
      pipe([815, 765, 815, 84, 1310, 84], 69, steel);
      hero(963, 337, 1.05, "panic", "mouth_OH");
      local(349, 481, envelope, 1.26, -0.1);
      word("87 °C", 337, 174, 575, 229, cream, 27);
      save("thumbnail-2");
      init(1280, 720, dark);
      for (let i = 0; i < 13; i++) path([i * 110, 0, i * 110, 720], "#35545b", 4);
      for (let i = 0; i < 8; i++) path([0, i * 110, 1280, i * 110], "#35545b", 4);
      dot(239, 414, 385, gold, 15);
      hero(215, 390, 1.12, "facepalm", "mouth_MBP");
      word("IMMER", 896, 119, 647, 142, cream, 16);
      word("HEISSER?", 939, 272, 609, 146, gold, 16);
      local(623, 413, graph, 1.08);
      dot(986, 537, 67, "", 13, red);
      path([1111, 664, 1029, 586, 1063, 594, 1029, 586, 1036, 624], red, 19);
      save("thumbnail-3");

      for (const [i, clip] of clips.entries()) {
        init(1080, 1920, [teal, dark, "#417493"][i]);
        for (let x = 0; x < 1150; x += 110) path([x, -4, x, 1940], "#ffffff12", 16);
        for (const y of [63, 1790]) pipe([-64, y, 1140, y], 63, steel);
        for (const x of [115, 965]) for (const y of [63, 1790]) box(x, y - 48, 37, 96, 6, teal, 7);
        box(252, 12, 576, 106, 28, gold, 8);
        label("SKILL MINISTER", 540, 67, 61);
        word(clip.title[0], 540, 266, 956, 126, cream, 18);
        word(clip.title[1], 540, 413, 940, 138, gold, 19);
        box(-34, 529, 1148, 646, 30, steel, 9);
        box(-30, 544, 1140, 616, 9, ink);
        box(49, 1243, 982, 400, 48, ink, 6);
        box(49, 1227, 982, 400, 48, cream, 8);
        path([192, 1230, 147, 1186, 310, 1230], ink, 8, cream);
        path([195, 1230, 309, 1230], cream, 11);
        local(
          540,
          1768,
          () => {
            if (i === 0) envelope();
            else if (i === 1) {
              box(-319, -153, 638, 320, 36, dark, 12);
              local(-207, -68, graph, 0.83);
            } else {
              box(-291, -142, 582, 284, 17, gold, 13);
              for (let j = -228; j < 250; j += 61) path([j, -112, j, 110], "#c78027", 19);
              box(-211, -78, 422, 156, 15, cream, 9);
              label("Volume", 0, 0, 103);
            }
          },
          0.56,
          -0.07,
        );
        const group = subs.filter(s => s.start >= clip.start && s.start < clip.end);
        for (const [j, s] of group.entries()) {
          box(68, 1263, 940, 334, 14, cream, 0);
          const lines: string[] = [];
          for (const w of s.text.split(" ")) {
            c.font = "700 66px Inter";
            if (lines.length && c.measureText(lines.at(-1) + " " + w).width <= 833)
              lines[lines.length - 1] += " " + w;
            else lines.push(w);
          }
          for (const [k, v] of lines.entries())
            word(v, 516, 1430 + (k - (lines.length - 1) / 2) * 82, 846, 66, ink);
          save(clip.id + "-" + j);
        }
      }
      return images;
    },
    { clips, subs },
  );
  for (const [name, bytes] of Object.entries(art))
    writeFileSync((name.startsWith("thumbnail") ? out : tmp) + "/" + name + ".png", Buffer.from(bytes, "base64"));
} finally {
  server.close();
  await browser.close();
}

if (!process.argv.includes("--art"))
  for (const { id, start, end } of clips) {
    const group = subs.filter(s => s.start >= start && s.start < end);
    const files = group.map(
      (s, i) =>
        "file '" +
        id +
        "-" +
        i +
        ".png'\noption framerate 30\nduration " +
        ((group[i + 1]?.start ?? end) - (i ? s.start : start)),
    );
    writeFileSync(
      tmp + "/" + id + ".txt",
      files.join("\n") + "\nfile '" + id + "-" + (group.length - 1) + ".png'\noption framerate 30\n",
    );
    execFileSync("ffmpeg", [
      "-v",
      "error",
      "-y",
      "-ss",
      String(start),
      "-i",
      out + "/EP-0002.mp4",
      "-safe",
      "0",
      "-f",
      "concat",
      "-i",
      tmp + "/" + id + ".txt",
      "-filter_complex",
      "[0:v]scale=1080:608:flags=lanczos,setsar=1[v];[1:v]fps=30[bg];[bg][v]overlay=0:548:shortest=1[video]",
      "-map",
      "[video]",
      "-map",
      "0:a",
      "-t",
      String(end - start),
      "-c:v",
      "libx264",
      "-crf",
      "16",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-movflags",
      "+faststart",
      out + "/short-" + id + ".mp4",
    ]);
  }
