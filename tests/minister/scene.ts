import { readFileSync, writeFileSync } from "node:fs";
import { fps, impact, type Fall } from "../../scripts/minister.ts";
import { narration } from "../../scripts/narration.ts";

const directory = "dist/minister";
const take = JSON.parse(readFileSync("exports/minister/sarkastisch.json", "utf8"));
const { mouths } = narration(directory, take, 10);
const cues: Fall[] = [{ start: 63, variant: "minister_faceplant" }];
const impacts = cues.map((cue, i) =>
  `<audio id="thud-${i}" class="clip" src="assets/thud.wav" data-start="${impact(cue) / fps}" data-duration="0.2" data-track-index="2"></audio>`
);
const html = readFileSync("tests/minister/index.html", "utf8")
  .replace("<!-- impacts -->", impacts.join("\n"))
  .replace("/* cues */[]", JSON.stringify(cues))
  .replace("/* mouths */[]", JSON.stringify(mouths));
writeFileSync(`${directory}/index.html`, html);
