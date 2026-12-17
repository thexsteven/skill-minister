import { ease } from "./walk.ts";

type Shot = [frame: number, lead: number, y: number, zoom: number];

export function trackingCamera(shots: Shot[]) {
  if (!shots.length || shots.some(([frame, x, y, z], i) =>
    !Number.isSafeInteger(frame) || (i > 0 && frame <= shots[i - 1][0]) ||
    ![x, y, z].every(Number.isFinite) || z <= 0)) throw new RangeError("Ungültige Kamerafahrt");

  return (frame: number, target: number) => {
    const next = shots.findIndex(s => s[0] > frame);
    const a = shots[next < 0 ? shots.length - 1 : Math.max(0, next - 1)];
    const b = next > 0 ? shots[next] : a;
    const t = a === b ? 0 : ease((frame - a[0]) / (b[0] - a[0]));
    const x = target + a[1] + t * (b[1] - a[1]);
    const y = a[2] + t * (b[2] - a[2]);
    const zoom = a[3] + t * (b[3] - a[3]);
    function layer(ctx: CanvasRenderingContext2D, parallax = 1) {
      ctx.setTransform(zoom, 0, 0, zoom, ctx.canvas.width / 2 - x * zoom * parallax, ctx.canvas.height / 2 - y * zoom);
    }
    return { x, y, zoom, layer };
  };
}
