import { setup as pilot } from "./pilot.js";
import { fps, poseAt } from "./minister.js";
import { stepLength, walkAt } from "./walk.js";
import { trackingCamera } from "./camera.js";
import { workshop, teal, dark } from "./world.js";
import { rooms } from "./rooms.js";

export async function setup(canvas, { start, mouths, cues }) {
  const opening = await pilot(canvas, { mouths: mouths.slice(0, start.flow), cues: cues.slice(0, 1) });
  const { actor, sprite, postOffice, foot } = opening;
  const c = canvas.getContext("2d", { alpha: false });
  const tools = workshop(c);
  const { hall, belt, pipe, box } = tools;
  const scale = 0.42;
  const bodyAt = f => poseAt(f, cues).body;
  const time = (id, seconds) => start[id] + Math.round(fps * seconds);
  // Weg in Schritten ab Ende des Piloten. Jeder Halt lässt die freie Hand am Motiv ankommen.
  const path = [
    ["flow", 0, 16],
    ["check", -1.6, 18],
    ["archive", -2.2, 18],
    ["series", -4.4, 18],
    ["graph", -4.8, 19],
    ["containers", -6.8, 20],
    ["compose", -2.5, 19],
    ["linux", -3.7, 19],
    ["web", -3.8, 19],
    ["finale", -4.5, 20],
  ];
  const origin = 38 * stepLength * scale;
  let previous = origin;
  const locations = {};
  const walks = path.map(([id, seconds, steps]) => {
    const from = previous;
    previous += (steps - 1) * stepLength * scale;
    locations[id] = previous + 750;
    return { begin: bodyAt(time(id, seconds)), steps, from };
  });
  const view = rooms(tools, locations, start, opening);
  const shots = [];
  function shotsAt(id, keys) {
    for (const [s, lead, y, z] of keys) shots.push([time(id, s), lead, y, z]);
  }
  shotsAt("flow", [
    [0, 612, 481, 0.91],
    [3, 785, 485, 0.92],
    [7.6, 768, 458, 0.88],
    [10, 580, 481, 0.99],
    [13.6, 564, 459, 1.17],
    [15.5, 564, 482, 1.14],
    [17, 435, 514, 1],
  ]);
  shotsAt("check", [
    [1.8, 431, 475, 1.06],
    [4.2, 414, 425, 1.12],
    [5.3, 264, 418, 1.38],
    [8.2, 520, 490, 0.94],
    [11.5, 554, 487, 0.95],
    [13.2, 560, 500, 1.01],
  ]);
  shotsAt("archive", [
    [2.6, 682, 465, 0.86],
    [5, 593, 504, 1.14],
    [7, 559, 504, 1.19],
    [9.6, 561, 489, 1.07],
    [11, 453, 506, 1.01],
    [14, 785, 450, 0.93],
  ]);
  shotsAt("series", [
    [1.6, 857, 461, 0.86],
    [6.5, 547, 477, 0.94],
    [9.2, 606, 449, 1.11],
    [15.4, 587, 463, 1.1],
    [18.6, 487, 505, 0.98],
    [22, 497, 456, 0.87],
  ]);
  shotsAt("graph", [
    [0.5, 709, 479, 0.85],
    [3.3, 807, 481, 0.83],
    [6.7, 529, 486, 0.93],
    [10.6, 554, 449, 1.12],
    [13, 857, 452, 1.43],
    [15.8, 855, 456, 1.45],
    [19.9, 545, 476, 0.94],
    [23.6, -40, 481, 0.96],
    [26.5, -599, 460, 0.9],
  ]);
  shotsAt("containers", [
    [1, -580, 446, 0.82],
    [4.5, 335, 474, 0.66],
    [7, 608, 456, 0.89],
    [11, 532, 486, 0.97],
    [14, 629, 491, 0.98],
    [17.6, 609, 501, 1],
    [20.7, 577, 460, 1.13],
    [22, 575, 487, 0.99],
  ]);
  shotsAt("compose", [
    [2, 680, 470, 0.92],
    [5.3, 784, 492, 0.84],
    [9.5, 564, 493, 0.95],
    [12.9, 612, 448, 1.12],
    [15.5, 376, 489, 1],
  ]);
  shotsAt("linux", [
    [1.7, 814, 456, 0.86],
    [5, 567, 489, 0.94],
    [8.6, 569, 473, 0.97],
    [11.6, 597, 458, 1.09],
    [14.9, 406, 483, 0.88],
  ]);
  shotsAt("web", [
    [2.6, 550, 492, 0.94],
    [6, 814, 460, 0.82],
    [9.6, 510, 487, 0.9],
    [13.9, 532, 493, 0.95],
    [16.5, 541, 480, 0.94],
    [20.6, 477, 448, 1.19],
    [24.6, 659, 473, 0.81],
  ]);
  shotsAt("finale", [
    [1.7, 750, 476, 0.75],
    [6.6, 530, 484, 0.81],
    [11, 751, 460, 0.98],
    [15.7, 730, 466, 0.98],
    [18.8, 547, 480, 0.88],
    [21, 433, 458, 1.09],
    [24.8, 469, 441, 1.19],
  ]);
  const camera = trackingCamera(shots);
  const gestures = [
    ["flow", 1, "point_right"],
    ["flow", 8.6, "explain"],
    ["flow", 14, "point_right"],
    ["check", 2.7, "confused"],
    ["check", 7.6, "point_right"],
    ["check", 13.1, "explain"],
    ["archive", 0.3, "confused"],
    ["archive", 5.2, "explain"],
    ["archive", 8.8, "point_right"],
    ["series", 2.7, "explain"],
    ["series", 9.1, "point_right"],
    ["series", 19.8, "confused"],
    ["graph", 1.3, "explain"],
    ["graph", 6.5, "point_right"],
    ["graph", 16.5, "explain"],
    ["graph", 23.5, "point_left"],
    ["containers", 1.8, "sarcastic"],
    ["containers", 6.7, "explain"],
    ["containers", 13.8, "point_right"],
    ["containers", 20, "explain"],
    ["compose", 2, "explain"],
    ["compose", 8.8, "point_right"],
    ["compose", 14.6, "sarcastic"],
    ["linux", 1.9, "point_right"],
    ["linux", 6.5, "explain"],
    ["linux", 11.6, "point_right"],
    ["web", 1.7, "explain"],
    ["web", 7.3, "point_right"],
    ["web", 12.1, "explain"],
    ["web", 18.1, "point_right"],
    ["finale", 0.6, "explain"],
    ["finale", 6.4, "point_right"],
    ["finale", 12.5, "explain"],
    ["finale", 19.8, "sarcastic"],
  ].map(([id, t, name]) => ({ name, begin: bodyAt(time(id, t)) }));
  return seconds => {
    const f = Math.max(0, Math.min(mouths.length - 1, Math.floor(seconds * fps + 1e-6)));
    if (f < start.flow) return opening(seconds);
    const body = bodyAt(f);
    const route = walks.findLast(w => body >= w.begin);
    const walk = walkAt(body - route.begin, route.steps);
    const x = route.from + scale * walk.distance;
    const shot = camera(f, x);
    hall(shot, f, 3310);
    if (shot.x < 7500) {
      postOffice(f);
      for (let b = 2250; b < 4260; b += 512) foot(b);
      belt(2000, 605, 2300, 1314.56 + (f - 691) * 7.5);
    }
    view(f, shot);
    const gesture = gestures.findLast(g => body >= g.begin && body < g.begin + actor.durations[g.name]);
    const looking = (1 - Math.cos((f - start.flow) / 32)) / 2;
    const left = shot.x < x;
    actor.draw(f, {
      walk,
      body: gesture?.name ?? "idle",
      offset: gesture?.begin ?? 0,
      mouth: mouths[f],
      blink: (f + 55) % 118,
      cues,
      gaze: { x: looking * (left ? -1 : 1), y: looking * (0.2 + 0.65 * Math.sin(f / 76)) },
    });
    c.drawImage(sprite, x - 752 * scale, 913 - 1596 * scale, sprite.width * scale, sprite.height * scale);
    shot.layer(c, 1.22);
    for (let a = 4685; a < 34000; a += 1437) {
      if (Math.abs(a - shot.x * 1.22) > 1800) continue;
      pipe([a - 160, 1230, a - 160, 1022, a + 130, 1022, a + 130, 1210], 62, dark);
      for (const b of [-105, 75]) box(a + b, 977, 29, 92, 6, teal);
    }
    canvas.dataset.frame = String(f);
  };
}
