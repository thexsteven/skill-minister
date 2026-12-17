import type { trackingCamera } from "./camera.ts";

// Konturen und Farben der Kulissen. Die Figur behält ihre eigene Rive-Palette.
export const ink = "#332624",
  cream = "#fff4d8",
  gold = "#ffc450",
  red = "#eb6040";
export const teal = "#389f95",
  dark = "#21434a",
  steel = "#8ab5ae",
  ice = "#9befda";

export function workshop(c: CanvasRenderingContext2D) {
  c.lineCap = c.lineJoin = "round";
  function paint(fill: string, w: number, stroke: string) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function box(x: number, y: number, width: number, height: number, r: number, color: string, w = 5, stroke = ink) {
    c.beginPath();
    c.roundRect(x, y, width, height, r);
    paint(color, w, stroke);
  }
  function dot(x: number, y: number, radius: number, color: string, w = 4, stroke = ink) {
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI * 2);
    paint(color, w, stroke);
  }
  function path(points: number[], color = ink, w = 5, fill = "") {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (fill) c.closePath();
    paint(fill, w, color);
  }
  function label(text: string, x: number, y: number, size: number, color = ink, font = "Inter") {
    c.fillStyle = color;
    c.font = `700 ${size}px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, x, y);
  }
  function local(x: number, y: number, draw: () => void, scale = 1, angle = 0) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.rotate(angle);
    draw();
    c.restore();
  }
  function pipe(points: number[], width = 42, color = steel, edge = ink) {
    path(points, edge, width + 9);
    path(points, color, width);
    path(
      points.map(n => n - width * 0.18),
      "#ffffff50",
      width * 0.22,
    );
  }
  function wheel(x: number, y: number, r: number, angle: number, color = red) {
    local(
      x,
      y,
      () => {
        dot(0, 0, r, "", 18);
        dot(0, 0, r, "", 10, color);
        for (let i = 0; i < 3; i++) {
          c.rotate((Math.PI * 2) / 3);
          path([0, 0, 0, r - 6], ink, 11);
          path([0, 0, 0, r - 6], color, 5);
        }
        dot(0, 0, 10, cream);
      },
      1,
      angle,
    );
  }
  function belt(x: number, y: number, length: number, travel: number) {
    box(x, y, length, 81, 40, dark, 6);
    box(x + 24, y + 9, length - 48, 9, 4, steel, 0);
    for (let i = 45; i <= length - 32; i += 88) {
      local(
        x + i,
        y + 43,
        () => {
          dot(0, 0, 24, steel);
          dot(0, 0, 7, dark, 3);
          path([0, -13, 0, -19], cream, 6);
        },
        1,
        travel / 24,
      );
    }
    for (let i = 31 + (travel % 44); i < length - 19; i += 44) path([x + i, y + 1, x + i + 3, y + 8], ink, 5);
  }
  function hall(camera: ReturnType<ReturnType<typeof trackingCamera>>, f: number, post: number) {
    const { layer, x, zoom } = camera;
    const span = 960 / zoom;
    layer(c, 0.23);
    const sky = c.createLinearGradient(0, 20, 0, 590);
    sky.addColorStop(0, "#83d1d2");
    sky.addColorStop(1, "#fff6ce");
    c.fillStyle = sky;
    c.fillRect(-4000, -1800, 18000, 4000);
    for (let i = -2; i < 9; i++) {
      const b = i * 635;
      for (let j = 0; j < 5; j++)
        dot(b + 80 + j * 52 + 15 * Math.sin(j + f / 56), 210 - j * 26, 34 + j * 6, "#fff6dd", 0);
      box(b + 50, 222, 61, 460, 3, "#9cbab3", 0);
      for (let k = 0; k < 3; k++) box(b + 50, 246 + k * 68, 61, 31, 0, "#efb697", 0);
      for (let k = 0; k < 3; k++) {
        const a = b + k * 213;
        path([a, 446, a + 215, 340, a + 215, 730, a, 730], "", 0, "#95c2bd");
        for (let j = 0; j < 4; j++) box(a + j * 46 + 18, 455, 30, 63, 2, "#c2dace", 0);
      }
    }

    layer(c, 0.68);
    const outline = "#627877",
      pale = "#ffebbe";
    box(x * 0.68 - span - 5, -1200, 2 * span + 10, 1340, 0, pale, 0);
    for (let a = Math.floor((x * 0.68 - span) / 760) * 760; a < x * 0.68 + span; a += 760) {
      box(a, 130, 760, 550, 0, "", 32, outline);
      for (let j = 1; j < 4; j++) path([a + j * 190, 140, a + j * 190, 670], outline, 10);
      path([a, 337, a + 760, 337], outline, 11);
      path([a + 280, 151, a + 46, 570, a + 105, 570, a + 339, 151], "", 0, "#ffffff3b");
      box(a - 77, 65, 154, 670, 0, pale, 5, outline);
      box(a - 61, 65, 13, 610, 3, "#e4bd8e", 0);
      for (let j = 0; j < 7; j++) {
        box(a + 15 - (j % 2) * 37, 220 + j * 57, 48, 21, 3, "#edc699", 0);
      }
      const h = 146 + (a % 3) * 32;
      path([a + 401, -240, a + 401, h], outline, 9);
      dot(a + 401, h + 41, 37, "#fff9ce", 4, outline);
      box(a + 369, h - 36, 64, 69, 14, outline, 0);
      path([a + 365, h - 15, a + 437, h - 15, a + 510, h + 38, a + 292, h + 38], outline, 5, gold);
      box(a + 287, h + 35, 228, 12, 5, "#ffdf84", 4, outline);
    }
    layer(c);
    const left = x - span - 20;
    box(left, 573, 2 * span + 40, 345, 0, "#d4e4c9", 0);
    box(post, 573, 8000, 345, 0, "#f3d9b1", 0);
    for (let a = Math.floor(left / 158) * 158; a < x + span; a += 158) {
      for (let j = 0; j < 4; j++) box(a - 79 * (j % 2), 575 + j * 76, 158, 76, 0, "", 3, "#a6bda8");
    }
    box(left, 554, 2 * span + 40, 30, 4, steel, 4, outline);
    box(left, 796, 2 * span + 40, 63, 0, "#527878", 4, outline);
    box(left, 845, 2 * span + 40, 990, 0, "#f7d8a4", 4, "#856648");
    for (let a = Math.floor(left / 322) * 322; a < x + span; a += 322) {
      path([a, 847, a - 58, 1110], "#dda971", 4);
      path([a + 8, 920, a + 72, 920], "#fff0c8", 6);
    }
    box(left, 973, 2 * span + 40, 40, 0, "#d69453", 4, "#856648");
    path([left, 981, x + span + 10, 981], "#ffe1a3", 7);
    box(left, 1013, 2 * span + 40, 490, 0, "#aa7350", 0);
    for (let a = Math.floor(left / 106) * 106; a < x + span; a += 106) {
      dot(a, 997, 6, "#ffe7a4", 3, "#895638");
    }
    box(left, -450, 2 * span + 40, 504, 0, steel, 5, outline);
    box(left, 34, 2 * span + 40, 24, 0, "#65908e", 5, outline);
  }
  return { box, dot, path, label, local, pipe, wheel, belt, hall };
}
