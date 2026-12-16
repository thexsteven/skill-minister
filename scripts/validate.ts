import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { validateEpisode } from "./episode.ts";

const folders = readdirSync("episodes", { withFileTypes: true }).filter(
  (entry) => entry.isDirectory() && !entry.name.startsWith("."),
);
if (!folders.length) throw new Error("Keine Episoden gefunden.");

for (const folder of folders) {
  const directory = join("episodes", folder.name);
  const file = join(directory, "episode.json");
  console.log(`Prüfe ${file}`);
  const data = JSON.parse(readFileSync(file, "utf8"));
  validateEpisode(directory, data);
}
console.log(`Episoden und Dateiverweise geprüft: ${folders.length}`);
