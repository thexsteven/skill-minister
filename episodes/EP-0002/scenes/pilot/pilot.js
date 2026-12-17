import { load } from "./load.js";
import { fps, poseAt } from "./minister.js";
import { ease, walkAt } from "./walk.js";
import { trackingCamera } from "./camera.js";
import { workshop, ink, cream, gold, red, teal, dark, steel, ice } from "./world.js";

const cameraAt = trackingCamera([
  [0, 250, 524, 1.21],
  [100, 494, 505, 0.96],
  [184, 423, 506, 1.09],
  [258, 400, 510, 1.2],
  [325, 534, 410, 1.54],
  [367, 556, 428, 1.36],
  [434, 479, 510, 1.1],
  [510, 386, 511, 1.03],
  [585, 427, 511, 1.04],
  [667, 476, 460, 1.1],
  [797, 741, 469, 0.96],
  [901, 606, 468, 0.94],
  [1015, 701, 478, 1.1],
  [1145, 689, 480, 1.02],
  [1244, 612, 481, 0.91],
]);
const scale = 0.42;
const ground = 913;
const temperature = 87;
const payload = JSON.stringify({ temp_C: temperature });
const topic = "werk/ofen";

export async function setup(canvas, { mouths, cues }) {
  const sprite = document.createElement("canvas");
  sprite.width = 2460;
  sprite.height = 1700;
  const [actor] = await Promise.all([
    load(sprite),
    document.fonts.load("700 44px Inter"),
    document.fonts.load("700 44px Mono"),
  ]);
  const c = canvas.getContext("2d", { alpha: false });
  const { local, box, dot, path, label, pipe, wheel, belt, hall } = workshop(c);
  const brown = "#a8462a",
    copper = "#ed8d52",
    pale = "#ffe0a2";
  function bolt(x, y) {
    dot(x, y, 8, cream, 3);
    path([x - 3, y + 3, x + 3, y - 3], ink, 2);
  }
  function foot(x) {
    box(x - 29, 620, 58, 208, 6, teal);
    box(x - 48, 791, 96, 44, 8, dark);
    bolt(x, 812);
  }
  function gauge(x, y, r, angle) {
    local(
      x,
      y,
      () => {
        dot(0, 0, 86, dark, 6);
        dot(0, 0, 73, cream);
        for (let j = -5; j <= 5; j++) local(0, 0, () => path([0, -61, 0, -48], j >= 3 ? red : ink, 6), 1, j * 0.39);
        local(0, 0, () => path([0, 13, 0, -52], red, 8), 1, angle);
        dot(0, 0, 10, ink);
        path([-19, 36, 19, 36], steel, 5);
      },
      r / 86,
    );
  }
  function factory(f) {
    for (const x of [-483, 293, 874]) {
      local(x, 0, () => {
        pipe([-200, -100, -200, 373, 0, 373, 0, 750], 65, "#d98f54", "#714c39");
        for (const y of [435, 663]) box(-49, y, 98, 28, 5, pale, 4, "#714c39");
        foot(-121);
        foot(127);
        if (x === 293) {
          box(-165, 344, 330, 426, 57, dark, 7);
          box(-160, 338, 320, 359, 54, "#6cbbb0", 6);
          for (let y = 0; y < 4; y++) box(-106, 553 + y * 30, 212, 15, 7, dark, 3);
          gauge(0, 445, 78, 0.38 + 0.16 * Math.sin(f / 9));
          box(-93, 728, 186, 16, 6, gold, 0);
          return;
        }
        box(-195, 462, 390, 299, 68, teal, 7);
        box(-188, 584, 376, 121, 42, "#297878", 0);
        box(-209, 528, 418, 37, 8, steel);
        for (let j = -165; j < 187; j += 66) bolt(j, 546);
        wheel(93, 653, 59, f / 80);
        gauge(-81, 656, 64, 0.28 + 0.12 * Math.sin(f / 12));
        box(-159, 499, 211, 12, 6, ice, 0);
      });
    }
    pipe([-835, 91, 345, 91, 345, 181, 735, 181, 735, 81, 1610, 81, 1610, 336], 52, copper);
    for (const x of [-190, 296, 923, 1332, 1551]) box(x, 50, 24, 82, 6, pale);
    box(1544, 123, 132, 203, 12, brown, 7);
    for (const y of [127, 188, 253]) box(1529, y, 162, 28, 6, copper);
    local(1547, 0, () => {
      foot(-197);
      foot(193);
      box(-257, 235, 514, 538, 122, brown, 8);
      box(-257, 235, 491, 498, 116, red, 0);
      box(-225, 325, 20, 161, 10, "#ffaf70", 0);
      path([-211, 290, -186, 272, -123, 259], "#ffaf70", 14);
      box(-281, 682, 562, 79, 13, copper, 7);
      box(-281, 367, 562, 47, 10, copper, 6);
      for (let x = -246; x <= 248; x += 82) {
        bolt(x, 391);
        bolt(x, 718);
      }
      label("OFEN  01", 0, 313, 53, cream);
      box(-174, 436, 348, 230, 62, ink);
      box(-154, 455, 308, 194, 44, "#742922", 5, "#fdb966");
      for (let i = -1; i <= 1; i++) {
        local(
          i * 82,
          622,
          () => {
            c.beginPath();
            c.moveTo(-44, 0);
            c.bezierCurveTo(-74, -57, 0, -64, -14, -122);
            c.bezierCurveTo(29, -97, 17, -52, 36, -70);
            c.quadraticCurveTo(64, -15, 37, 0);
            c.fillStyle = gold;
            c.fill();
            path([-22, 0, 4, -66, 24, 0], "", 0, cream);
          },
          0.93 + 0.17 * Math.sin(f / 6 + 2 * i),
        );
      }
      path([-120, 625, 120, 625], ink, 14);
      for (let x = -78; x < 123; x += 78) path([x, 451, x, 636], ink, 11);
      box(-195, 478, 54, 46, 6, steel);
      box(-195, 582, 54, 46, 6, steel);
    });
    pipe([1690, 532, 1908, 532, 1908, 353], 24, steel);
    const heat = ease((f - 221) / 41);
    path([1701, 532, 1908, 532, 1908, 354], gold, 10 * heat + 0.1);
    local(0, -72, () => {
      box(1764, 245, 291, 197, 36, dark, 7);
      box(1780, 262, 259, 112, 22, "#153339", 4);
      label(f < 223 ? "– – °C" : `${Math.round(temperature * heat)} °C`, 1909, 321, 61, ice, "Mono");
      label("SENSOR", 1909, 407, 29, cream);
      dot(1797, 406, 10, heat === 1 ? ice : red);
      if (f > 253 && f < 286)
        for (let i = -1; i <= 1; i++)
          local(
            1909,
            248,
            () => {
              path([0, -16, 0, -27 - 25 * Math.sin(((f - 253) * Math.PI) / 33)], ink, 7);
            },
            1,
            i * 0.57,
          );
    });
  }
  function postOffice(f) {
    for (const a of [3685, 5390]) {
      box(a, 141, 451, 648, 19, "#d1a26d", 5, "#916e54");
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 3; i++) {
          local(a + 83 + i * 142, 226 + j * 154, () => {
            box(-65, -65, 130, 130, 6, "#a47757", 4, "#856249");
            if ((i + j) % 3 !== 0)
              local(
                0,
                6,
                () => {
                  box(-49, -35, 98, 70, 4, cream, 3, "#90684e");
                  path([-47, -32, 0, 3, 47, -32], "#90684e", 3);
                },
                1,
                (i - j) * 0.07,
              );
            box(-64, 14, 128, 50, 5, "#e1b580", 4, "#90684e");
            box(-25, 29, 50, 18, 3, pale, 3, "#90684e");
          });
        }
    }
    local(3310, 0, () => {
      for (const x of [-280, 280]) {
        box(x - 43, -100, 86, 930, 8, red, 6);
        for (let i = 0; i < 8; i++)
          path(
            [x - 39, 65 + i * 100, x + 39, 102 + i * 100, x + 39, 151 + i * 100, x - 39, 114 + i * 100],
            "",
            0,
            cream,
          );
        box(x - 57, 735, 114, 100, 8, brown);
      }
      box(-352, 62, 704, 167, 42, red, 7);
      box(-337, 76, 674, 138, 33, cream, 4);
      label("MQTT", 63, 148, 94);
      box(-255, 111, 113, 73, 7, gold, 5);
      path([-251, 115, -198, 157, -146, 115], ink, 5);
      for (let j = 0; j < 3; j++) path([-296 + j * 7, 127 + 17 * j, -269, 127 + 17 * j], ink, 5);
    });
    for (const s of [-1, 1]) {
      pipe([4440, 480, 4690, 480, 4833, 480 + s * 187, 5075, 480 + s * 187], 59, dark);
      pipe([4440, 480, 4690, 480, 4833, 480 + s * 187, 5075, 480 + s * 187], 18, cream);
    }
    foot(4316);
    foot(4564);
    box(4234, 234, 412, 542, 73, brown, 7);
    box(4234, 207, 412, 529, 75, red, 7);
    box(4213, 230, 454, 103, 23, cream, 7);
    label("Mosquitto", 4440, 284, 64);
    box(4264, 357, 352, 241, 26, dark, 6);
    box(4283, 378, 314, 196, 22, ink, 4);
    for (let i = 0; i < 3; i++) dot(4380 + i * 86, 690, 27, f >= 824 + i * 10 ? ice : brown, 6);
    const press = ease((f - 818) / 12) - ease((f - 839) / 18);
    box(4410, -110, 60, 209 + press * 86, 4, steel);
    box(4335, 95 + press * 86, 210, 35, 8, dark);
    for (const s of [-1, 1]) {
      const active = f >= (s < 0 ? 891 : 941);
      const delivered = f >= 1133;
      local(5108, 480 + s * 187, () => {
        box(-201, -121, 402, 249, 35, dark, 7);
        box(-185, -104, 370, 214, 21, cream, 4);
        label(s < 0 ? "Hallenanzeige" : "Node-RED", 0, -60, 42);
        box(-161, -22, 322, 105, 14, active ? teal : "#ccb89b");
        if (active)
          label(delivered ? (s < 0 ? "87 °C" : "temp_C → 87") : topic, 0, 33, delivered ? 42 : 49, cream, "Mono");
        else for (let j = -1; j <= 1; j++) dot(j * 36, 30, 7, cream, 0);
        dot(158, -80, 10, active ? ice : brown, 3);
      });
    }
  }
  function parcel(x, y, size, stamp, tilt = 0) {
    local(
      x,
      y,
      () => {
        box(-211, -118, 422, 238, 17, "#d78938", 7);
        box(-210, -118, 420, 214, 14, gold, 5);
        box(-34, -116, 68, 209, 0, pale, 0);
        path([-205, -13, 205, -13], brown, 4);
        box(-191, -16, 382, 92, 9, cream, 4);
        label(payload, 0, 32, 43, dark, "Mono");
        if (stamp > 0)
          local(
            0,
            -67,
            () => {
              box(-150, -36, 300, 72, 8, red, 5);
              label(topic, 0, 2, 47, cream, "Mono");
            },
            stamp,
            -0.035,
          );
      },
      size,
      tilt,
    );
  }

  const render = seconds => {
    const f = Math.max(0, Math.min(mouths.length - 1, Math.floor(fps * seconds + 1e-6)));
    const { body } = poseAt(f, cues);
    const first = walkAt(body, 12);
    const second = walkAt(body - 372, 28);
    const x = scale * (first.distance + second.distance);
    const shot = cameraAt(f, x);
    const ramp = (start, length) => ease((f - start) / length);
    hall(shot, f, 3310);
    if (shot.x < 3300) factory(f);
    if (shot.x > 1750) postOffice(f);

    const travel = f < 375 ? 0 : f < 691 ? (f - 375) * 4.16 : 1314.56 + (f - 691) * 7.5;
    for (let b = 2250; b < 4260; b += 512) foot(b);
    belt(2000, 605, 2300, travel);
    if (f > 309 && f < 375) {
      const t = ramp(309, 49);
      local(
        1909 + 191 * t,
        249 + 233 * t - 119 * Math.sin(Math.PI * t),
        () => {
          dot(0, 0, 65, ice, 6);
          label(String(temperature), 0, 3, 62, dark, "Mono");
        },
        1 - ramp(350, 24),
      );
    }
    if (f > 345 && f < 1068) {
      const size =
        ramp(345, 30) *
        (1 + 0.07 * Math.sin(Math.PI * ramp(356, 22))) *
        (1 - 0.42 * ramp(786, 32)) *
        (1 - ramp(1060, 8));
      const stamp = ramp(481, 14) * (1 + 0.09 * Math.sin(Math.PI * ramp(492, 13)));
      parcel(
        Math.min(4440, 2100 + travel),
        482 - 24 * Math.sin(Math.PI * ramp(482, 14)),
        size,
        stamp,
        0.12 * (1 - ramp(345, 33)),
      );
    }
    if (f >= 1060 && f < 1135) {
      for (const s of [-1, 1]) {
        const t = ramp(1060, 75);
        parcel(
          4440 + 667 * t,
          480 + s * 187 * ease((t - 0.12) / 0.39),
          0.58 * ramp(1060, 8) * (1 - ramp(1104, 28)),
          1,
        );
      }
    }
    const gesture = [
      [18, "explain", 96],
      [201, "point_right", 72],
      [314, "explain", 96],
      [605, "point_right", 72],
      [741, "explain", 96],
      [900, "point_right", 72],
      [1028, "explain", 96],
    ].find(([start, , length]) => body >= start && body < start + length);
    const look = ramp(190, 21) - ramp(291, 17) + ramp(400, 19) - ramp(471, 15) + ramp(770, 31) - ramp(1174, 27);
    actor.draw(f, {
      walk: body < 372 ? first : second,
      body: gesture?.[1] ?? "idle",
      offset: gesture?.[0] ?? 0,
      mouth: mouths[f],
      blink: (f + 55) % 118,
      cues,
      gaze: { x: look, y: look * (0.21 + 0.58 * ramp(930, 23) - 0.58 * ramp(999, 19)) },
    });
    c.drawImage(sprite, x - 752 * scale, ground - 1596 * scale, sprite.width * scale, sprite.height * scale);
    shot.layer(c, 1.22);
    for (const a of [-120, 840, 2950, 4685, 6122]) {
      pipe([a - 160, 1230, a - 160, 1022, a + 130, 1022, a + 130, 1210], 62, dark);
      for (const b of [-105, 75]) box(a + b, 977, 29, 92, 6, teal);
    }
    canvas.dataset.frame = String(f);
  };
  return Object.assign(render, { postOffice, foot, parcel, actor, sprite });
}
