import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const pilot = process.argv[2] === "pilot";
const video = pilot ? "exports/EP-0002-pilot.mp4" : "exports/minister.mp4";
const directory = pilot ? "dist/pilot" : "dist/minister";
const duration = pilot ? "41.500000" : "10.000000";
const probe = execFileSync("ffprobe", [
  "-v", "error", "-show_entries",
  "stream=codec_name,width,height,avg_frame_rate,duration,nb_frames",
  "-of", "json", video,
]);
const [picture, audio] = JSON.parse(probe.toString()).streams;
assert.deepEqual(picture, {
  codec_name: "h264", width: 1920, height: 1080,
  avg_frame_rate: "30/1", duration, nb_frames: pilot ? "1245" : "300",
});
assert.equal(audio.codec_name, "aac");
assert.equal(audio.duration, duration);

function decode(src: string, ...args: string[]) {
  return execFileSync("ffmpeg", ["-v", "error", "-i", src, ...args, "pipe:1"], { maxBuffer: 10000000 });
}

if (pilot) {
  // Die Kamera fährt während des Kontakts weiter. Das Fenster umfasst den Weg der Nasenspitze.
  const patch = decode(video, "-vf", "crop=64:44:928:916,format=gray", "-f", "rawvideo");
  for (let frame = 538; frame < 560; frame++) {
    const offset = frame * 64 * 44;
    const tip = patch.subarray(offset, offset + 64 * 44).findLastIndex(gray => gray < 95);
    const contact = Math.abs(Math.floor(tip / 64) - 40) <= 2;
    assert.equal(contact, frame >= 540 && frame <= 555, `Bodenkontakt in Bild ${frame}`);
  }
} else {
  // Der Balken wächst in jedem Bild um fünf Pixel.
  const track = decode(video, "-vf", "crop=1500:4:210:1002,format=gray", "-f", "rawvideo");
  assert.equal(track.length, 300 * 6000);
  for (let frame = 0; frame < 300; frame++) {
    const offset = frame * 6000 + 1500;
    const length = track.subarray(offset, offset + 1500).findLastIndex(v => v < 150) + 1;
    assert.ok(Math.abs(length - (frame + 1) * 5) <= 2, `Zeitsprung in Bild ${frame}`);
  }

  // Nur die Nasenspitze erreicht den unteren Rand dieses Ausschnitts.
  const patch = decode(video, "-vf", "crop=44:44:880:900,format=gray", "-f", "rawvideo");
  function contact(frame: number) {
    const offset = frame * 44 * 44;
    const tip = patch.subarray(offset, offset + 44 * 44).findLastIndex(gray => gray < 95);
    return Math.abs(Math.floor(tip / 44) - 39) <= 2;
  }
  for (let f = 0; f < 300; f++) assert.equal(contact(f), f >= 74 && f <= 89, `Bodenkontakt in Bild ${f}`);
}

function pcm(path: string) {
  const data = decode(path, "-ac", "1", "-ar", "48000", "-f", "f32le");
  return new Float32Array(data.buffer, data.byteOffset, data.length / 4);
}
const mix = pcm(video);
const voice = pcm(`${directory}/assets/voice.wav`);
const thud = pcm(`${directory}/assets/thud.wav`);
function correlation(samples: Float32Array, start: number) {
  let dot = 0;
  let a = 0;
  let b = 0;
  for (const [i, x] of samples.entries()) {
    const y = mix[start + i];
    dot += x * y;
    a += x * x;
    b += y * y;
  }
  return dot / Math.sqrt(a * b);
}
const hit = (pilot ? 540 : 74) * 1600;
assert.ok(correlation(voice.subarray(0, hit), 0) > 0.95);
assert.ok(correlation(voice.subarray(hit + thud.length), hit + thud.length) > 0.95);
assert.ok(correlation(voice.subarray(hit, hit + thud.length), hit) > 0.25);
// Den kurzen Stoß unabhängig von der Lautstärke der Stimme messen.
for (let i = 0; i < voice.length; i++) mix[i] -= voice[i];
assert.ok(correlation(thud, hit) > 0.85);
console.log(pilot ? "1245 Bilder, Stoß und durchgehende Stimme geprüft." :
  "300 Bilder, Nase am Boden von Bild 74 bis 89, Stoß und durchgehende Stimme geprüft.");
