import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const out = "exports/EP-0001/arne";
const { spans, cuts }: { spans: number[][]; cuts: number[] } =
  JSON.parse(readFileSync(`${out}/arne-zeit.json`, "utf8"));
const chapterWords = [0, 45, 128, 198, 249, 333, 378, 460, 515, 557, 592, 655, 747];
const titles = ["Ein Rechner per Post", "Warum läuft es nur beim Entwickler?",
  "Was Docker verpackt", "Container und der gemeinsame Kernel", "Image oder Container?",
  "Die erste Webseite", "Dockerfile Zeile für Zeile", "Image bauen und Container starten",
  "Port 8181 und Port 8000", "Den Container anhalten", "Zwei Dienste mit Docker Compose",
  "Volumes und der Testbeleg", "Was gehört wohin? Der letzte Klick"];
const starts = chapterWords.map(i => Math.round(spans[i][0] * 1000));
const end = cuts[cuts.length - 1] / 30;
const meta = titles.map((title, i) => [
  "[CHAPTER]", "TIMEBASE=1/1000", `START=${starts[i]}`,
  `END=${starts[i + 1] ?? end * 1000}`, `title=${title}`,
].join("\n"));
writeFileSync(`${out}/kapitel.ffmeta`, [";FFMETADATA1", ...meta, ""].join("\n"));
const files = cuts.slice(1).map((last, i) => {
  const name = `teil${i}.mp4`;
  const stream = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_streams", "-of", "json", `${out}/${name}`], { encoding: "utf8" })).streams[0];
  if (Number(stream.nb_frames) !== last - cuts[i] || stream.r_frame_rate !== "30/1" ||
    stream.width !== 1920 || stream.height !== 1080 || stream.codec_name !== "h264") {
    throw Error(`Bildformat oder Schnittlänge prüfen bei ${name}`);
  }
  return `file '${name}'\nduration ${(last - cuts[i]) / 30}`;
});
writeFileSync(`${out}/teile.txt`, `${files.join("\n")}\n`);
execFileSync(process.execPath, ["episodes/EP-0001/scenes/versand/sound.ts",
  `${out}/arne-zeit.json`, `${out}/geraeusche.wav`]);
// Arne sprach das zweite „up“ als „U-P“ aus. Dasselbe Wort aus dem
// ersten Compose-Befehl einsetzen, den Beginn von „erzeuge“ unverändert lassen.
execFileSync("ffmpeg", ["-y", "-v", "error", "-i", `${out}/Arne-original.mp3`,
  "-filter_complex", "[0:a]aresample=48000,asplit=3[a][b][c];" +
  "[a]atrim=end=306.595,afade=t=out:st=306.582:d=0.013[first];" +
  "[b]atrim=start=278.671:end=278.870,asetpts=PTS-STARTPTS,afade=t=in:d=0.005," +
  "afade=t=out:st=0.194:d=0.005,volume=1dB,apad=whole_dur=0.499[up];" +
  "[c]atrim=start=307.094,asetpts=PTS-STARTPTS,afade=t=in:d=0.012[last];" +
  "[first][up][last]concat=n=3:v=0:a=1", "-c:a", "pcm_s16le", `${out}/Arne.wav`]);
execFileSync("ffmpeg", ["-y", "-v", "error", "-i", `${out}/Arne.wav`,
  "-i", `${out}/geraeusche.wav`, "-filter_complex",
  "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=7.8dB[voice];" +
  "[1:a]volume=-5dB[fx];[voice][fx]amix=inputs=2:duration=longest:normalize=0," +
  "alimiter=limit=0.78:level=0:latency=1", "-c:a", "pcm_s16le", `${out}/Mix.wav`]);
execFileSync("ffmpeg", ["-y", "-v", "error", "-xerror", "-f", "concat", "-safe", "1",
  "-i", `${out}/teile.txt`, "-i", `${out}/Mix.wav`, "-f", "ffmetadata", "-i", `${out}/kapitel.ffmeta`,
  "-map", "0:v:0", "-map", "1:a:0", "-map_chapters", "2", "-metadata", "artist=Skill Minister",
  "-metadata", `title=${JSON.parse(readFileSync("episodes/EP-0001/episode.json", "utf8")).title}`,
  "-metadata:s:a:0", "language=deu", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
  "-movflags", "+faststart", `${out}/EP-0001-Docker-Arne.mp4`]);
console.log("Master mit", end, "Sekunden und", titles.length, "Kapiteln");
