import init from "./canvas_advanced.min.mjs";
import { createMinister } from "./minister.js";

async function asset(name) {
  const response = await fetch(new URL(name, import.meta.url));
  if (!response.ok) throw new Error(`${name} (HTTP ${response.status})`);
  return response.arrayBuffer();
}

export async function load(canvas) {
  const [wasmBinary, data] = await Promise.all([asset("rive.wasm"), asset("minister.riv")]);
  const rive = await init({ wasmBinary, locateFile: name => new URL(name, import.meta.url).href });
  const actor = await createMinister(canvas, rive, new Uint8Array(data));
  window.addEventListener("pagehide", actor.dispose, { once: true });
  return actor;
}
