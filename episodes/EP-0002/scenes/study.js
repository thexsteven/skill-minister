import { workshop, ink, cream, red, gold, dark, ice, teal, steel } from "./world.js";
import { trackingCamera } from "./camera.js";
import { ease } from "./walk.js";

// Layoutprobe für den Anschluss rechts der Post. Bis zur Freigabe ohne Schnitt oder Ton.
const samples = [81, 85, 84, 87];
const focus = trackingCamera([
  [0, 6650, 490, 1],
  [90, 6650, 490, 1],
  [180, 8460, 490, 1],
  [260, 8460, 490, 1],
  [350, 10270, 490, 1],
  [430, 10270, 490, 1],
  [530, 8340, 490, 0.32],
]);

export function study(canvas, frame) {
  const shot = focus(frame, 0);
  const c = canvas.getContext("2d");
  const { box, path, dot, label, pipe, local, belt, hall, wheel } = workshop(c);
  hall(shot, frame, 3310);
  const reveal = ease((frame - 430) / 100);
  if (reveal > 0) {
    // Servergehäuse um die laufenden Dienste, Webzugriff von außen.
    box(5000, 990, 6800, 1600, 0, dark, 0);
    box(5000, -1600, 6800, 1520, 0, dark, 0);
    for (const x of [5820, 7630, 9440]) {
      box(x, -50, 1650, 1005, 58, "", 42, ink);
      box(x, -50, 1650, 1005, 58, "", 21, gold);
      for (let j = 0; j < 12; j++) box(x + 97 + j * 127, 1005, 68, 51, 9, steel, 0);
    }
    label("Docker Engine", 8450, 1285, 162, cream);
    box(5800, 1450, 5320, 300, 58, teal, 20);
    label("Linux", 8450, 1612, 155, cream);
    pipe([6160, -670, 10240, -670, 10240, -82], 42, ice);
    path([10158, -196, 10240, -71, 10322, -196], ink, 9, ice);
    box(5800, -832, 1200, 316, 52, cream, 17);
    label("Browser", 6400, -663, 160);
    label("HTTPS", 7570, -830, 117, ice);
    box(8260, -832, 1270, 316, 52, red, 17);
    label("Traefik", 8895, -663, 157, cream);
    box(5530, -65, 252, 1020, 28, red, 9);
    local(5655, 432, () => label("Mosquitto", 0, 0, 124, cream), 1, -Math.PI / 2);
  }

  local(6650, 0, () => {
    const t = ease(frame / 73);
    box(-676, 226, 1352, 596, 95, "#ad4939", 9);
    box(-623, 261, 1246, 492, 56, red, 7);
    box(-382, 116, 764, 182, 43, cream, 8);
    label("Node-RED", 0, 210, 91);
    belt(-803, 565 - 53 * t, 1606, frame * 4);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 464;
      local(
        x,
        499 - 110 * t,
        () => {
          if (i < 2) pipe([142, 0, 321, 0], 16, cream);
          box(-158, -67, 316, 134, 25, i === 1 ? gold : cream, 7);
          label(["MQTT in", "JSON", "temp_C"][i], 0, 0, 54);
          for (const side of [-1, 1]) dot(side * 157, 0, 13, teal);
        },
        0.74 + 0.26 * t,
      );
    }
    dot(-464 + 928 * t, 548 - 86 * t, 48, ice, 6);
    label("87", -464 + 928 * t, 548 - 86 * t, 43);
    for (const side of [-1, 1]) wheel(525 * side, 684, 40, frame / 30);
    label("msg.payload.temp_C", 0, 677, 49, cream, "Mono");
  });
  local(8460, 0, () => {
    const t = ease((frame - 180) / 80) * (1 - reveal);
    box(-726, 181, 1452, 642, 38, dark, 9);
    box(-384, 100, 768, 151, 36, gold, 7);
    label("InfluxDB", 0, 184, 85);
    for (let i = 0; i < 4; i++) {
      const y = 273 + i * 126;
      box(-647, y, 1294, 113, 16, steel, 6);
      box(-598, y + 18, 294, 78, 8, cream);
      label(`09:0${i}`, -451, y + 61, 48, ink, "Mono");
      box(-223, y + 26, 152, 52, 17, dark);
      dot(574, y + 56, 17, ice);
    }
    if (t > 0) {
      c.save();
      c.globalAlpha = t;
      box(-45, 307, 565, 411, 25, dark);
      c.restore();
    }
    for (let i = 0; i < 4; i++) {
      const y = 273 + i * 126;
      const x = 138 + t * (i * 131 - 107);
      const cy = y + 57 + t * (390 + (87 - samples[i]) * 49 - y - 57);
      dot(x, cy, 48, gold, 5);
      label(String(samples[i]), x, cy, 44);
    }
  });
  local(10270, 0, () => {
    box(-452, 660, 904, 194, 41, teal, 8);
    box(-695, 116, 1390, 625, 88, steel, 10);
    box(-636, 159, 1272, 540, 49, dark, 8);
    label("Grafana", 0, 233, 72, cream);
    label("°C", -528, 258, 41, gold);
    for (let i = 0; i < 4; i++) {
      const y = 320 + i * 86;
      path([-437, y, 523, y], "#587474", 4);
      label(String(87 - 2 * i), -528, y, 42, cream);
      const x = i * 296 - 399;
      label(`09:0${i}`, x, 642, 42, cream, "Mono");
      if (frame < 350 + i * 19) continue;
      const cy = 320 + (87 - samples[i]) * 43;
      if (i) path([x - 296, 320 + (87 - samples[i - 1]) * 43, x, cy], ice, 12);
      dot(x, cy, 21, gold, 5);
    }
    for (let j = 0; j < 7; j++) dot(j * 97 - 291, 795, 22, j < 4 ? ice : red, 5);
  });
}
