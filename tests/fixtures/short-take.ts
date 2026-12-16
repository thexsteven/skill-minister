// Zwei getrennte Sinustöne in vier Sekunden Stille.
const pcm = Buffer.alloc(4 * 48000 * 2);
for (const [start, frequency] of [
  [500, 440],
  [2200, 660],
]) {
  for (let i = 0; i < 600 * 48; i++) {
    const sample = Math.round(8000 * Math.sin((2 * Math.PI * frequency * i) / 48000));
    pcm.writeInt16LE(sample, (start * 48 + i) * 2);
  }
}
// PCM-WAV mit fester Länge. Eine FFmpeg-Pipe kennt die RIFF-Größe beim Schreiben nicht.
const header = Buffer.alloc(44);
header.write("RIFF");
header.writeUInt32LE(pcm.length + 36, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(48000, 24);
header.writeUInt32LE(96000, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);
export const wav = Buffer.concat([header, pcm]);

export const script = "Eins. Zwei.";
export const alignment = {
  characters: [...script],
  character_start_times_seconds: [0.5, 0.6, 0.7, 0.8, 1, 1.1, 2.2, 2.3, 2.4, 2.5, 2.7],
  character_end_times_seconds: [0.6, 0.7, 0.8, 1, 1.1, 2.2, 2.3, 2.4, 2.5, 2.7, 2.8],
};
export const fixture = {
  audio_base64: wav.toString("base64"),
  alignment,
  normalized_alignment: alignment,
};
