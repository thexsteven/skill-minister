import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const video = "exports/smoke.mp4";
const probe = execFileSync("ffprobe", [
  "-v", "error", "-show_entries",
  "stream=codec_name,width,height,avg_frame_rate,duration,nb_frames",
  "-of", "json", video,
]);
assert.deepEqual(JSON.parse(probe.toString()).streams, [{
  codec_name: "h264",
  width: 640,
  height: 360,
  avg_frame_rate: "30/1",
  duration: "4.000000",
  nb_frames: "120",
}]);

// Prüfe die farbigen Ziffern in jedem Bild, auch unmittelbar am Schnitt.
const frames = execFileSync("ffmpeg", [
  "-v", "error", "-i", video, "-vf", "crop=112:80,scale=28:20",
  "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1",
]);
const stride = 28 * 20 * 3;
assert.equal(frames.length, 120 * stride);
for (let frame = 0; frame < 120; frame++) {
  let matches = 0;
  for (let i = frame * stride; i < (frame + 1) * stride; i += 3) {
    const red = frames[i];
    const green = frames[i + 1];
    const blue = frames[i + 2];
    if (frame < 60 ? green > 150 && green - red > 40 : red > 160 && red - blue > 60) {
      matches++;
    }
  }
  assert.ok(matches > 15, `Unerwartetes Testbild in Frame ${frame}`);
}
console.log("MP4 geprüft: H.264, 640×360, 30 fps, 120 Bilder, Schnitt bei 2 s.");
