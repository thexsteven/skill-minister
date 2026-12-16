// Coordinates and acting are evaluated from the seek time, even on a reverse seek.
const node = id => document.getElementById(id);
const set = (id, name, value) => node(id).setAttribute(name, value);
const show = (id, on) => node(id).classList.toggle("hide", !on);
const place = (id, x, y, angle = 0, scale = 1, sy = scale) =>
  set(id, "transform", `translate(${x} ${y}) rotate(${angle}) scale(${scale} ${sy})`);
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => x * x * (3 - 2 * x);
const pop = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const { sin, cos, PI } = Math;

// The approved sample covers the opening paragraph. Local staging supplies its word anchors.
const beats = [0, 1.32, 4.3, 6, 8.52, 10.12, 14, 16, 17.55, 20, 25];
function storyTime(time) {
  const anchors = window.take?.anchors ?? beats;
  const i = anchors.findIndex(t => t > time);
  if (i < 1) return time;
  return beats[i - 1] + (beats[i] - beats[i - 1]) *
    (time - anchors[i - 1]) / (anchors[i] - anchors[i - 1]);
}

function draw(time, t = storyTime(time)) {
  const u = (start, length) => clamp((t - start) / length);
  const ease = (start, length) => smooth(u(start, length));
  const pulse = (start, length) => sin(PI * u(start, length));
  const spring = (start, length) => pop(u(start, length));
  const during = (a, b) => t >= a && t < b;
  const impact = pulse(3.12, .21);
  const reveal = ease(1.05, 1.35);
  const punch = ease(4.09, .26) - ease(5.58, .34);
  const follow = ease(10, .45) - ease(13.64, .5);
  const zoom = 1 + 2.49 * (1 - reveal) + .14 * punch + .025 * follow;
  const cx = 566 + 394 * reveal - 30 * punch - 4 * follow;
  const cy = 403 + 137 * reveal + 25 * punch + 14 * impact * sin(104 * t);
  set("stage", "viewBox",
    `${cx - 960 / zoom} ${cy - 540 / zoom} ${1920 / zoom} ${1080 / zoom}`);

  // Opening close-up, heavy parcel, delayed impact on the stamp.
  show("room", t < 17.75 && !during(6.08, 9.79));
  show("shipment", t < 6.08);
  show("address", t < 4.24);
  const lift = 115 * pulse(2.39, .73);
  place("parcel", 570, 920 - lift, -3 * pulse(2.52, .6), 1 + .055 * impact, 1 - .095 * impact);
  place("pc", 0, -484 - 21 * pulse(3.2, .28), 2 * pulse(3.21, .29));
  set("tick", "stroke-dashoffset", 46 * (1 - ease(0, .28)));
  place("glint", -74 + 205 * ease(.12, 1.18), 0);
  for (const [part, sign] of [["lidL", -1], ["lidR", 1]]) {
    const theta = sign * (80 * (1 - spring(1.61, .8)) + 15 * pulse(3.1, .32));
    set(part, "transform", `rotate(${theta} ${sign * 360} -304)`);
  }
  show("smack", during(3.12, 3.32));
  place("smack", 570, 736, 0, 2.9 + impact);
  const bounce = u(3.13, 1.17);
  place("rubber", 1068 + 16 * bounce, 945 - 329 * 4 * bounce * (1 - bounce)
    - 36 * pulse(4.3, .21), 365 * bounce - 5);
  const mark = u(4.24, .12);
  show("postmark", mark > 0);
  place("postmark", 0, 0, -7, 1 + .78 * (1 - mark));

  // Eight poses share the same face and hand. A blink closes the entire eye, including its pupil.
  const pose = t < 1.3 ? "neutral" : t < 3.1 ? "speaking" : t < 3.43 ? "shocked" :
    t < 6 ? "annoyed" : t < 10.7 ? "explaining" : t < 11.6 ? "shocked" :
    t < 13.95 ? "desperate" : t < 15.26 ? "explaining" : t < 16.86 ? "pointing" :
    t < 17.56 ? "smug" : "neutral";
  const shock = Number(pose === "shocked");
  const tired = Number(pose === "desperate");
  const grin = Number(pose === "smug");
  const point = pose === "pointing" || pose === "explaining";
  const annoyed = Number(pose === "annoyed");
  const mug = during(9.4, 14);
  const breathe = sin(t * 3);
  const lean = ease(10.7, .33) - ease(13.55, .5);
  const raise = ease(15.09, .31) - ease(17, .36);
  place("minister", 1390 + 57 * lean - 34 * raise, 148 + 6 * breathe, 0, 1.08);
  node("minister").dataset.pose = pose;
  set("head", "transform", `translate(0 ${breathe * 4 - 15 * shock}) rotate(${-6 * annoyed +
    7 * lean - 5 * raise + 5 * grin + 1.5 * sin(5 * t)} 0 418)`);
  const blink = Math.max(...[2.62, 4.91, 10.51, 12.59, 14.78, 17.07].map(at => pulse(at, .148)));
  const look = ease(1.88, .33) - ease(4.32, .25) + ease(9.62, .55) - ease(13.3, .3)
    + ease(14.98, .36) - ease(16.85, .24);
  for (const [side, x] of [["L", -100], ["R", 100]]) {
    const y = 247 - shock * 36;
    const curve = shock ? 78 : 0;
    set(`eye${side}`, "d", `M${x - 71} ${y}q71 ${-curve} 142 0q-1 94-71 94t-71-94Z`);
    const tilt = side === "L" ? 11 * annoyed - 19 * tired : 19 * tired - 18 * (grin + raise);
    set(`brow${side}`, "transform", `translate(0 ${-62 * shock - 15 * tired - (side === "R" ? raise * 22 : 0) + 3 * breathe}) rotate(${tilt} ${x} 201)`);
  }
  set("eyes", "transform", `translate(0 265) scale(1 ${1 - .94 * blink}) translate(0 -265)`);
  place("pupils", -34 * look, 262 + 17 * look - shock * 8, 0, 1);
  show("bags", tired === 1);
  const talking = window.take ? window.take.spans.some(([a,b]) => time >= a && time < b)
    : during(1.31, 4.01) || during(4.37, 5.1) || during(9.98, 13.57) || during(14.03, 16.85);
  const open = shock ? 48 : talking ? 34 * Math.max(0, sin(30 * time) + .24 * sin(17 * time)) : 0;
  const lip = tired ? -23 : grin ? 28 : 0;
  set("mouth", "d", open > 4 ? `M-38 386Q-35 ${382 - 1.6 * open} 2 ${386 - open}Q36 ${382 - open} 38 386Z`
    : `M-32 377Q2 ${377 + lip} 32 ${377 - 11 * grin}`);
  set("tongue", "d", open > 23 ? "M-23 382Q-4 362 27 382Z" : "M0 0");
  const rescue = spring(11.25, .6) - ease(13.43, .48);
  const hx = mug ? -327 + 33 * rescue : -196 - 122 * raise;
  const hy = mug ? 505 - 131 * rescue : 596 - 81 * raise + 6 * breathe;
  set("sleeve", "d", `M-122 455Q-183 469 ${hx - 16} ${hy - 55}L${hx + 6} ${hy + 51}Q-156 649-104 538`);
  place("hand", hx, hy, mug ? 6 * rescue : 10 * raise);
  show("point", point && !mug);
  show("fist", !point || mug);
  show("mug", mug);
  set("steam","opacity",.48 + .26 * sin(7 * t));

  // The actual demo labels remain readable as the cursor hesitates.
  show("application", during(5.63, 10.22));
  place("application", 2220 * (1 - ease(5.63, .48)) - 2200 * ease(9.78,.44), 0);
  const formIn = spring(5.86,.55);
  place("form", 100 * (1 - formIn), 135 * (1 - formIn) - 13 * ease(6.6, 2.7), 0, .94 + .06 * formIn);
  const cursor = ease(6.31, 1.56);
  place("pointer", 1101 - 434 * cursor + 21 * pulse(8.55,.5), 887 - 169 * cursor + 9 * sin(t * 6), -11);
  const pull = spring(8.29,.35);
  const flee = u(8.76,.94) ** 2;
  const dx = 575 * flee;
  place("fax", dx, -44 * pulse(8.18,.47) - 18 * Math.abs(sin(22 * t)) * pull, -6 * pull);
  place("sheet", 0, 113 * (1 - spring(7.43, .47)));
  place("plug", dx - 55 - 112 * pull, 207 * pull, -10 * pull);
  set("cable","d",`M${dx - 91} -76 q-268 20 ${-57 - 157 * pull} ${-240 + 250 * pull}`);

  // The same server now fails at the second desk.
  show("fault", during(8, 14.22));
  place("fault", 542 - 1100 * ease(13.7,.52), 607 + 15 * pulse(10.82,.21), 0, 1.08);
  const heat = spring(10.72, .53);
  place("fire", 0, -114, 3.6 * sin(t * 19), .95 + .04 * sin(t * 27), heat * (.77 + .063 * sin(t * 16)));
  place("error", 0, 0, 4 * pulse(10.5, .47), .89 + .12 * spring(10.35,.4));
  show("alarm", during(10.74,11.19));

  show("docker", during(13.76, 17.94));
  const arrive = spring(13.78, .64);
  const fold = ease(14.89, .41);
  place("cardboard", 554, 885 + (1 - arrive) * 588, 0, 1 + fold * .22, 1 - fold);
  const unfold = spring(15.04,.56);
  place("container", 553, 850 - 128 * unfold + 14 * sin(5 * t),
    -8 * pulse(15.1,.62) + 1.4 * sin(4 * t), 1.14 * unfold);
  place("shine",0,0,0,1 + .06 * sin(12 * t));
  show("shine", during(15.42,16.9));

  show("delivery", during(17.26, 21.31));
  place("delivery", 2490 * (1 - ease(17.26,.49)), 0);
  const roll = ease(17.51, 1.37) - ease(20.13, 1.04);
  const rattle = pulse(17.51,1.37) + pulse(20.13,1.04);
  place("porter", 389 + 61 * roll, 903 + rattle * sin(28 * t) * 9, 0, .99);
  set("porterHead","transform",`rotate(${-6 * ease(18.64,.6) + sin(5 * t)} 0 -330)`);
  place("sweat",0,69 * u(18.7,1.18));
  place("trolley", 1202 + 861 * (1 - roll), 953);
  place("load",0,0,-1.7 * rattle * sin(15 * t) + 2.8 * pulse(18.81,.42));
  const axis = 4.5 * PI * roll;
  set("spoke","d",`M${-11*cos(axis)} ${-11*sin(axis)}l${22*cos(axis)} ${22*sin(axis)}`);
  show("rewind", during(20.05, 21.12));
  set("rewind","opacity",.84 + .15 * sin(32 * t));
  show("monday", t >= 20.94);
  place("monday",0,1270 * (1 - ease(20.94,.37)));
  const shift = ease(21.95,.74);
  place("calendar",960 - 455 * shift,551 + 10 * sin(4 * t), -4 + 8 * pulse(21.33,.81),
    .86 + .15 * spring(21.18,.44) - .24 * shift);
  place("inbox",1412,801 + 608 * (1 - spring(22.05,.63)));
  place("letter",0,-1760 * (1 - spring(22.51,.74)), 5 * (1 - ease(22.51,.74)) - 3 + .8 * sin(4 * t));
}

window.__hf ??= {};
window.__hf.buildReady ??= {};
window.__hf.buildReady.versand = Promise.all([
  document.fonts.load("700 48px Amt"), document.fonts.load("700 48px Code"),
]);
function seek(time) {
  if (window.episode) window.episode(time + window.take.offset);
  else draw(time);
}
window.addEventListener("hf-seek", ({ detail }) => seek(detail.time));
seek(0);
