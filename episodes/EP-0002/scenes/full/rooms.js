import { ink, cream, red, gold, dark, ice, teal, steel } from "./world.js";
import { ease } from "./walk.js";

const samples = [81, 85, 84, 87];
const shadow = "#70362c",
  navy = "#162f3a",
  blue = "#447999",
  paper = "#ffdfa1",
  copper = "#dc8141";
const mix = (a, b, t) => a + (b - a) * t;
const ramp = (s, at, length = 0.55) => ease((s - at) / length);

export function rooms(tools, X, start, opening) {
  const { box, dot, path, label, pipe, local, belt } = tools;
  const { foot, parcel } = opening;
  function rivets(w, y) {
    for (const x of [-w, w]) {
      dot(x, y, 10, cream, 3);
      path([x - 4, y + 4, x + 4, y - 4], ink, 3);
    }
  }
  function sign(text, y, w, color = gold, size = 63) {
    box(-w / 2, y - 58, w, 116, 29, color, 7);
    label(text, 0, y + 3, size);
    rivets(w / 2 - 29, y);
  }
  function coin(x, y, n = 87, r = 54, color = gold) {
    local(
      x,
      y,
      () => {
        dot(0, 0, 55, color, 6);
        dot(0, 0, 46, "", 3, "#ffffffaa");
        label(String(n), 0, 1, 51, ink, "Mono");
      },
      r / 55,
    );
  }
  function arrow(x, y, a = 0, col = ink, size = 1) {
    local(x, y, () => path([-24, -21, 1, 0, -24, 21], col, 10), size, a);
  }
  function screen(x, y, w, h, tint = navy) {
    box(x - 8, y + 12, w + 16, h + 6, 47, ink);
    box(x, y, w, h, 44, steel, 7);
    box(x + 22, y + 21, w - 44, h - 42, 30, tint, 6);
  }
  function slot(x, y, w, text, fill = cream, size = 44) {
    box(x - w / 2, y - 46, w, 92, 16, fill, 5);
    label(text, x, y + 1, size, ink, "Mono");
  }
  function clock(x, y, r, minute, hour = 9) {
    local(
      x,
      y,
      () => {
        dot(0, 0, 185, dark, 8);
        dot(0, 0, 161, cream, 6);
        for (let j = 0; j < 60; j++)
          local(
            0,
            0,
            () => path([0, -146, 0, j % 5 === 0 ? -123 : -138], ink, j % 5 === 0 ? 8 : 3),
            1,
            (j * Math.PI) / 30,
          );
        local(0, 0, () => path([0, 18, 0, -99], ink, 17), 1, ((hour + minute / 60) * Math.PI) / 6);
        local(0, 0, () => path([0, 22, 0, -132], red, 11), 1, (minute * Math.PI) / 30);
        dot(0, 0, 14, gold);
      },
      r / 185,
    );
  }
  function flow(t) {
    const join = ramp(t, 3.8, 3.1);
    foot(-413);
    foot(381);
    box(-594, 176, 1188, 570, 80, shadow, 8);
    box(-594, 155, 1188, 553, 80, red, 8);
    sign("Node-RED", 156, 500, cream, 66);
    belt(-776, 495 - 67 * join, 1472, t * 96 + 3000);
    for (let i = 0; i < 3; i++) {
      const active = t > 8 + 3.1 * i;
      local(
        (i - 1) * 406,
        426 - 80 * join,
        () => {
          if (i < 2) pipe([139, 0, 267, 0], 17, ice);
          box(-157, -64, 314, 128, 25, active ? gold : cream, 7);
          label(["MQTT in", "JSON", "temp_C"][i], 0, 0, 54);
          for (const x of [-156, 156]) dot(x, 0, 13, teal);
        },
        0.68 + join * 0.32,
      );
    }
    const p = ramp(t, 8.7, 6.8);
    const x = mix(-690, 428, p);
    if (t >= 3.3 && t < 12.5) parcel(x, 340 - 100 * join, 0.45 * (1 - ramp(t, 11.9)), 1);
    if (t > 11.9 && t < 18.6) coin(x, 250 - 12 * Math.sin(t * 4), 87, 53 * ramp(t, 11.9));
    screen(-464, 528, 928, 143);
    if (t > 7.6)
      label(
        t < 13.7 ? '{"temp_C":87}' : t < 16.1 ? "msg.payload.temp_C" : "temp_C  →  87",
        0,
        602,
        57,
        ice,
        "Mono",
      );
    else for (let j = -2; j <= 2; j++) dot(j * 85, 599, 18, (j + 2) * 0.7 < t - 2 ? ice : steel);
  }
  function check(t) {
    foot(-358);
    foot(360);
    pipe([-971, 316, -788, 316, -788, 367, -568, 367], 35, teal);
    box(-576, 211, 1152, 519, 58, copper, 8);
    box(-554, 230, 1108, 465, 52, gold, 0);
    sign("Zahl?", 181, 395, cream, 70);
    screen(-432, 265, 864, 174);
    label(t < 12.4 ? "„ziemlich warm“" : "87", 0, 351, 65, t < 12.4 ? "#ffb18d" : ice, "Mono");
    const tilt = (ramp(t, 6.5) - ramp(t, 12.1)) * 0.23 - ramp(t, 13) * 0.24;
    local(
      0,
      519,
      () => {
        box(-432, -19, 864, 38, 12, teal);
        rivets(389, 0);
      },
      1,
      -tilt,
    );
    path([-81, 615, 0, 515, 81, 615], ink, 6, cream);
    dot(0, 524, 24, dark);
    box(-490, 615, 337, 111, 12, red, 6);
    box(153, 615, 337, 111, 12, teal, 6);
    label("×", -321, 666, 87, cream);
    path([284, 666, 315, 692, 356, 644], cream, 16);
    if (t > 10.9 && t < 12.95) {
      const k = ramp(t, 11.3, 1.3);
      local(
        -312 * k,
        444 + 164 * k,
        () => slot(0, 0, 473, "ziemlich warm", paper, 46),
        0.75 * (1 - ramp(t, 12.43, 0.45)),
        k * -0.22,
      );
    }
    if (t >= 12.7 && t < 14.1) coin(343 * ramp(t, 12.7, 1), 461 + 60 * ramp(t, 12.9), 87, 49 * ramp(t, 12.7));
  }
  function archive(t) {
    box(-533, 218, 1066, 600, 89, teal, 8);
    box(-501, 247, 1002, 524, 62, "#73c6af", 6);
    sign("Wareneingang", 174, 727, cream, 65);
    const minute = 2 + ramp(t, 6.1, 1.5);
    clock(-226, 492, 218, minute);
    box(67, 347, 358, 308, 31, cream, 6);
    label("Ankunft", 246, 399, 48);
    screen(87, 451, 316, 141);
    label(t < 7.9 ? "--:--" : "09:03", 245, 520, 65, ice, "Mono");
    if (t >= 8) {
      local(165, 701, () => slot(0, 0, 479, "09:03  ·  87 °C", paper, 46), ramp(t, 8), -0.04);
    }
    if (t > 10) {
      const late = ramp(t, 10.2, 3);
      local(-710 + 428 * late, 720 - 75 * Math.sin(late * Math.PI), () => parcel(0, 0, 0.54, 1, 0.04), 1);
    }
  }
  function series(t) {
    box(-661, 142, 1322, 676, 41, dark, 9);
    sign("InfluxDB", 133, 538);
    slot(-402, 221, 322, "Ofen 01", paper, 49);
    for (let i = 0; i < 4; i++) {
      const a = [10.8, 13.3, 15.2, 17.4][i];
      const y = 317 + i * 128;
      const focus = ramp(t, a, 0.31) - ramp(t, a + 1.32, 0.42);
      local(
        -18 * focus,
        y,
        () => {
          box(-592, -55, 1184, 112, 18, focus > 0.5 ? gold : steel, 6);
          box(-522, -43, 291, 86, 10, cream, 5);
          label("09:0" + i, -377, 0, 51, ink, "Mono");
          box(-146, -20, 173, 43, 17, dark);
          if (i < 3 || t > 3.7) {
            coin(244, 0, samples[i], 47 + 6 * focus);
            label("°C", 365, 1, 46);
          }
          dot(520, 0, 14, t >= a ? ice : cream);
        },
        1 + focus * 0.035,
      );
    }
    if (t > 19 && t < 25) {
      local(
        78,
        385,
        () => {
          dot(0, 0, 81, red, 7);
          label("?", 0, 2, 106, cream);
        },
        ramp(t, 19.5),
        -0.11,
      );
    }
  }
  function plot(t) {
    const ys = samples.map(v => 320 + (87 - v) * 45);
    for (let i = 0; i < 4; i++) {
      const y = 320 + i * 90;
      path([-423, y, 526, y], "#5c797d", 4);
      label(String(87 - 2 * i), -489, y, 46, cream, "Mono");
      const x = -372 + i * 277;
      label("09:0" + i, x, 663, 47, cream, "Mono");
      const k = ramp(t, 5.6 + i * 0.92, 0.66);
      if (!k) continue;
      if (i)
        path([x - 277, ys[i - 1], x - 277 + 277 * k, mix(ys[i - 1], ys[i], k)], i === 2 && t > 12 ? gold : ice, 12);
      dot(x, ys[i], 22 * k, i === 3 ? gold : cream, 5);
    }

    if (t >= 12 && t < 17) {
      const k = ramp(t, 12);
      path([-95, 320, -95, 339, 182, 339, 182, 376], gold, 6);
      arrow(182, 378, Math.PI / 2, gold, 0.8);
      local(54, 515, () => label("−1 °C", 0, 0, 72, gold, "Mono"), k);
    } else if (t >= 17 && t < 22) {
      label("+6 °C", 280, 523, 71, ice, "Mono");
      path([519, 585, 519, 335], gold, 8);
      arrow(519, 335, -Math.PI / 2, gold);
    } else if (t >= 22) {
      const u = ramp(t, 22, 2.4);
      for (let j = 0; j < 7; j++)
        dot(182 + j * 46, 455 - j * 22.5 + u * 92 * Math.sin((j / 6) * Math.PI), 6, steel, 0);
      label("?", 310, 509, 77, gold);
    }
  }
  function graph(t) {
    box(-439, 660, 878, 179, 41, teal, 8);
    screen(-650, 107, 1300, 632);
    label("Grafana", 0, 216, 74, cream);
    label("°C", -482, 219, 46, gold);
    if (t < 5.7) {
      slot(0, 403, 650, "Ofen 01", ice, 65);
      label("09:00 – 09:03", 0, 566, 58, cream, "Mono");
      for (let i = 0; i < 4; i++) dot(-85 + i * 57, 653, 13, t > i + 1 ? gold : steel);
    } else plot(t);
    for (let j = 0; j < 7; j++) dot(j * 97 - 291, 789, 19, j < 4 ? ice : red, 5);
  }
  function crate(x, y, name, color, w = 393, h = 176) {
    local(x, y, () => {
      box(-w / 2, -h / 2 + 13, w, h, 11, ink);
      box(-w / 2, -h / 2, w, h, 11, color, 7);
      for (let j = 28; j < w - 15; j += 34) path([j - w / 2, 18 - h / 2, j - w / 2, h / 2 - 18], "#00000039", 9);
      slot(0, 1, w - 39, name, cream, Math.min(50, ((w - 54) / name.length) * 1.52));
    });
  }

  const services = ["Mosquitto", "Node-RED", "InfluxDB", "Grafana", "Traefik"];
  const colors = [gold, red, teal, copper, steel];
  function containers(t) {
    const lift = ramp(t, 17.8, 1.34);
    const drop = ramp(t, 19.5, 1.3);
    pipe([-548, 795, -548, 90, 548, 90, 548, 795], 61, blue);
    belt(-620, 717, 1240, t * 51 + 3500);
    for (let i = 0; i < 4; i++) {
      const j = [0, 1, 3, 4][i];
      const k = ramp(t, 7.8 + i * 0.53, 0.6);
      crate(-285, 616 - i * 136 - 950 * (1 - k), services[j], colors[j], 399, 121);
    }
    sign("Docker", 111, 454, ice, 66);
    const y = 425 - 851 * lift + 851 * drop;
    const x = 241;
    for (const a of [-128, 128]) path([x + a, -900, x + a, y - 97], ink, 12);
    box(x - 165, y - 150, 330, 56, 11, gold, 6);
    for (let j = 0; j < 6; j++) path([x - 148 + 53 * j, y - 106, x - 122 + 53 * j, y - 138], ink, 16);
    crate(x, y, "InfluxDB", lift === 1 ? ice : teal, 423);
    pipe([x, 528, x, 595], 42, gold);
    box(12, 572, 456, 137, 47, navy, 8);
    label("Volume", 182, 642, 58, cream);
    if (t > 12) coin(374, 641, 87, 53 * ramp(t, 12.7));
    if (t > 20.7) {
      local(x, 233, () => slot(0, 0, 320, "neu", ice, 52), ramp(t, 20.7), 0.04);
    }
    if (t < 7.8)
      local(
        -278,
        492,
        () => {
          box(-195, -158, 390, 315, 61, red, 8);
          box(-154, -97, 308, 194, 44, shadow, 7);
          for (let j = -1; j < 2; j++) {
            const a = j * 92;
            path([a - 42, 75, a - 11, -42 - 23 * Math.sin(t * 7 + j), a + 38, 75], ink, 5, gold);
          }
          label("01", 0, -129, 44, cream);
          for (const a of [-85, 0, 85]) path([a, -87, a, 87], ink, 11);
        },
        1 - ramp(t, 5.9, 1.8),
      );
  }
  function compose(t) {
    foot(-392);
    foot(398);
    box(-650, 136, 1300, 634, 43, teal, 7);
    sign("Docker Compose", 132, 803, paper, 70);
    const h = 161 + 315 * ramp(t, 4.1, 2.1);
    box(-579, 229, 547, h, 12, cream, 6);
    label("compose.yaml", -303, 297, 57, ink, "Mono");
    for (let i = 0; i < 3; i++) {
      const on = t >= 7.4 + i;
      const y = 411 + 109 * i;
      if (h < y - 184) continue;
      box(-531, y - 27, 53, 53, 7, on ? ice : paper);
      if (on) path([-522, y, -502, y + 19, -473, y - 28], dark, 9);
      label(["Dienste", "Netzwerke", "Volumes"][i], -273, y, 52);
    }
    box(-600, 201 + h, 589, 48, 23, paper);
    screen(9, 224, 594, 482);
    for (let i = 0; i < 5; i++) {
      const on = t > 13.4 + i * 0.23;
      const y = 282 + i * 68;
      dot(85, y, 15, on ? ice : steel);
      label(services[i], 325, y, 47, on ? cream : steel, "Mono");
    }
    const command = "docker compose up";
    label(command.slice(0, Math.floor(ramp(t, 10.6, 1.6) * command.length)), 304, 638, 48, gold, "Mono");
    if (t > 14.45) local(-283, 298, () => slot(0, 0, 450, "5 / 5", ice, 70), ramp(t, 14.45, 0.22), -0.23);
  }
  function linux(t) {
    box(-670, 141, 1340, 683, 64, blue, 8);
    box(-639, 176, 1278, 611, 43, navy, 6);
    sign("1 VM", 144, 345, cream, 68);
    for (let i = 0; i < 5; i++) {
      const active = ramp(t, 6.6 + i * 0.6);
      const x = -483 + i * 241;
      const y = i % 2 ? 272 : 415;
      pipe([x, y, x, 582], 29, active > 0.4 ? gold : steel);
      if (active > 0) dot(x, mix(y, 581, active), 14, ice);
      crate(x, y, services[i], colors[i], i % 2 ? 343 : 308, 130);
    }
    box(-589, 535, 1178, 143, 23, t > 8.6 ? ice : teal, 7);
    label("Linux-Kern", 0, 610, 73);
    for (let i = 0; i < 5; i++) dot(-525 + i * 51, 732, 13, t > 11.4 + i * 0.32 ? ice : steel);
    label("5 Container", 281, 735, 52, cream);
  }
  function curve(x, y, w, h, t) {
    screen(x, y, w, h);
    const a = w / 5;
    for (let i = 0; i < 4; i++) {
      const j = ramp(t, i * 0.22, 0.28);
      if (!j) continue;
      const u = x + a * (1 + i);
      const v = y + h * (0.73 - (samples[i] - 81) * 0.079);
      if (i) path([u - a, y + h * (0.73 - (samples[i - 1] - 81) * 0.079), u, v], ice, 9);
      dot(u, v, 13, i === 3 ? gold : cream);
    }
  }
  function web(t) {
    box(-643, 610, 1286, 219, 33, shadow, 8);
    box(-689, 598, 1378, 60, 15, copper, 7);
    for (let i = -1; i <= 1; i++) box(421 * i - 187, 681, 374, 119, 23, "#bc7251", 6);
    const send = ramp(t, 5.4, 3);
    const route = ramp(t, 15.4, 1.85);
    const back = ramp(t, 18.05, 2.56);
    pipe([-405, 328, 443, 328], 27, steel);
    pipe([-416, 520, 448, 520], 30, teal);
    if (back) path([445, 520, 445 - 868 * back, 520], ice, 12);
    box(-457, 468, 75, 126, 9, steel);
    box(-547, 570, 251, 29, 8, dark);
    if (t < 20.25) screen(-649, 207, 442, 279, cream);
    else curve(-649, 207, 442, 279, t - 20.25);
    if (t < 20.25) label(t >= 3.3 ? "ofen.test" : "…", -428, 354, 61, ink, "Mono");
    label("Browser", -421, 739, 55, cream);
    box(-129, 184, 258, 410, 41, red, 7);
    box(-153, 153, 306, 95, 34, copper, 6);
    label("Traefik", 0, 202, 56, cream);
    box(-74, 268, 148, 326, 34, navy, 6);
    for (let j = 0; j < 3; j++) dot(0, 331 + j * 97, 36, t > 15 ? ice : j === 0 ? red : steel, 6);
    label("Proxy", 0, 739, 55, cream);
    crate(446, 395, "Grafana", gold, 359, 237);
    label("Server", 421, 739, 55, cream);
    if (t >= 5.4 && t < 12) {
      local(
        -409 + 410 * send,
        337 - 199 * Math.sin(send * Math.PI),
        () => {
          box(-37, -67, 74, 89, 34, "", 15);
          box(-57, -25, 114, 89, 17, gold, 6);
          dot(0, 13, 13, ink);
          path([0, 24, 0, 40], ink, 10);
        },
        1 - ramp(t, 10.4),
      );
      slot(-426, 143, 291, "HTTPS", ice, 52);
    }
    if (t >= 12 && t < 18.1)
      local(
        445 * route,
        417 - 226 * Math.sin(route * Math.PI),
        () => slot(0, 0, 483, "Host: ofen.test", cream, 45),
        ramp(t, 12) * (1 - ramp(t, 17.4)),
      );
    if (t >= 18 && t < 20.7) curve(383 - 868 * back, 464, 169, 116, 2);
  }
  function finale(t) {
    box(-763, 107, 1526, 697, 61, teal, 9);
    screen(-736, 135, 1472, 636);
    box(-374, 190, 1033, 503, 45, "#325861", 5, steel);
    label("VM · Linux · Docker", 117, 444, 46, cream);
    const stops = [
      [-535, 302, "Sensor", 2],
      [-190, 302, "Mosquitto", 3.3],
      [155, 302, "Node-RED", 4.8],
      [500, 302, "InfluxDB", 6.9],
      [500, 582, "Grafana", 9],
      [155, 582, "Traefik", 13.1],
      [-535, 582, "Büro", 15.6],
    ];
    for (let j = 1; j < stops.length; j++) {
      const [x, y, , at] = stops[j],
        [u, v, , prev] = stops[j - 1];
      const p = ramp(t, prev, at - prev);
      path([u, v, x, y], steel, 15);
      path([u, v, mix(u, x, p), mix(v, y, p)], j < 4 ? gold : ice, 14);
      if (j >= 4) {
        const vertical = j === 4;
        const a = vertical ? 26 : 0,
          b = vertical ? 0 : 26;
        const q = ramp(t, vertical ? 8.6 : 1, vertical ? 0.65 : 1);
        path([u + a, v + b, x + a, y + b], steel, 5);
        if (q) arrow(u + (vertical ? 26 : -146), v + (vertical ? 65 : 26), vertical ? -Math.PI / 2 : 0, ice, 0.61);
      }
    }
    for (const [i, [x, y, name, a]] of stops.entries()) {
      local(
        x,
        y,
        () => {
          box(-142, -59, 284, 118, 22, t >= a ? (i < 4 ? gold : ice) : steel, 6);
          label(name, 0, 0, 49);
        },
        1 + 0.08 * Math.sin(ramp(t, a, 0.56) * Math.PI),
      );
    }
    for (let j = 1; j < stops.length; j++) {
      const [x, y, , at] = stops[j],
        [u, v, , prev] = stops[j - 1];
      const p = ramp(t, prev, at - prev);
      arrow(x === u ? x : x + (u < x ? -146 : 146), x === u ? y - 67 : y, Math.atan2(y - v, x - u), cream, 0.72);
      if (!p || p === 1) continue;
      const X = mix(u, x, p),
        Y = mix(v, y, p);
      if (j < 5) coin(X, Y - 79, 87, 41);
      else curve(X - 82, Y + 58, 164, 110, 2);
    }
    label("MQTT", -516, 440, 43, cream, "Mono");
    label("HTTPS", -194, 655, 40, ice, "Mono");
    if (t > 16)
      local(
        -106,
        441,
        () => {
          box(-492, -227, 984, 454, 45, cream, 8);
          curve(2, -187, 453, 371, 2);
          label("09:03", -246, -83, 64, ink, "Mono");
          label("87 °C", -246, 45, 125);
          if (t >= 20.5)
            local(
              225,
              82,
              () => {
                box(-163, -113, 326, 226, 14, gold, 9);
                path([-153, -99, 0, 13, 153, -99], ink, 10);
                path([-152, -122, 150, 124], red, 27);
              },
              ramp(t, 20.5),
              -0.13,
            );
        },
        ramp(t, 16.3, 1.2),
      );
  }

  const places = { flow, check, archive, series, graph, containers, compose, linux, web, finale };
  return (f, shot) => {
    const at = id => (f - start[id]) / 30;
    // Durchgehende Rückwand des Rechenzentrums mit Lüftung und Kabelpritschen.
    const from = X.containers - 940;
    const to = X.linux + 990;
    if (shot.x > from - 1700 && shot.x < to + 1700) {
      box(from, 58, to - from, 781, 6, "#58858a", 7);
      for (let j = 0; j < 4; j++) pipe([from + 20, 91 + j * 57, to - 20, 91 + j * 57], 35, j % 2 ? steel : dark);
      for (let j = from + 69; j < to; j += 188) {
        box(j, 260, 90, 491, 34, "#4c7477", 0);
        for (let i = 0; i < 6; i++) path([j + 19, 302 + i * 72, j + 69, 302 + i * 72], dark, 11);
      }
    }
    if (shot.x > X.web - 2420) {
      local(X.web, 0, () => {
        for (const x of [-860, 710]) {
          box(x, 69, 150, 592, 9, "#cf8f5a", 6);
          for (let j = 0; j < 4; j++) path([x + 17 + j * 37, 82, x + 17 + j * 37, 645], shadow, 4);
        }
        // Der Ficus markiert den Übergang ins Büro.
        for (let j = 0; j < 8; j++)
          local(
            758,
            675,
            () => {
              path([0, 5, -36, -153, 0, -227 - j * 24, 42, -169], dark, 5, j % 2 ? teal : "#94bc78");
            },
            1,
            (j % 2 ? 1 : -1) * (0.93 - j * 0.11),
          );
        path([659, 655, 848, 655, 823, 834, 691, 834], ink, 6, copper);
        box(641, 630, 221, 59, 13, gold, 6);
      });
    }
    for (const [id, draw] of Object.entries(places)) {
      if (Math.abs(X[id] - shot.x) > 960 / shot.zoom + 1060) continue;
      local(X[id], 0, () => {
        if (id === "archive" || id === "series") {
          for (const s of [-1, 1]) {
            const x = s * 781;
            box(x - 92, 138, 184, 692, 15, shadow);
            for (let i = 0; i < 8; i++) {
              box(x - 77, 154 + 84 * i, 154, 73, 7, paper);
              box(x - 26, 176 + 84 * i, 52, 19, 3, copper, 4);
            }
          }
        }
        if (["containers", "compose", "linux"].includes(id)) {
          for (const s of [-1, 1]) {
            box(813 * s - 81, 66, 162, 763, 13, dark);
            for (let j = 0; j < 10; j++) {
              box(813 * s - 68, 90 + 72 * j, 136, 59, 5, steel);
              dot(813 * s + 43, 117 + 72 * j, 10, (j + Math.floor(f / 16)) % 5 ? ice : gold, 2);
              path([813 * s - 43, 115 + 72 * j, 813 * s + 8, 115 + 72 * j], dark, 9);
            }
          }
        }
        draw(at(id));
      });
    }
    const a = at("flow");
    if (a < 3.3) {
      const k = ramp(a, 0, 3.3);
      parcel(mix(5107, X.flow - 690, k), 667 - 327 * k - 115 * Math.sin(k * Math.PI), 0.45 * ramp(a, 0), 1);
    }
    const b = at("check");
    if (b >= 0 && b < 6.2) {
      const k = ramp(b, 0, 6.2);
      local(
        mix(X.flow + 410, X.check, k),
        329 - 120 * Math.sin(k * Math.PI),
        () => slot(0, 0, 474, "ziemlich warm", paper, 46),
        ramp(b, 0) * (1 - ramp(b, 5.6)),
        0.08,
      );
    }
    const d = at("archive");
    if (d >= -1.6 && d < 8.5) {
      const k = ramp(d, -1.6, 7.9);
      coin(
        mix(X.check + 343, X.archive + 46, k),
        521 + 174 * k - 313 * Math.sin(k * Math.PI),
        87,
        56 * (1 - ramp(d, 8)),
      );
    }
    const s = at("series");
    if (s >= -2.5 && s < 3.7) {
      const k = ramp(s, -2.5, 6.2);
      coin(mix(X.archive + 300, X.series + 244, k), 701 - 423 * Math.sin(k * Math.PI), 87, 47);
    }
    const g = at("graph");
    if (g >= 0 && g < 6.6) {
      for (let j = 0; j < 4; j++) {
        const k = ramp(g, 0.28 * j, 5.7);
        if (k > 0 && k < 1)
          coin(
            mix(X.series + 244, X.graph - 380 + j * 245, k),
            mix(314 + j * 128, 570, k) - 204 * Math.sin(k * Math.PI),
            samples[j],
            48 * (1 - ramp(g, 5.5, 0.9)),
          );
      }
    }
  };
}
