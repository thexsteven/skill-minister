import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname } from "node:path";
import { pronunciationApi } from "./pronunciation.ts";

const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".mjs": "text/javascript",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".wav": "audio/wav",
  ".vtt": "text/vtt",
  ".wasm": "application/wasm",
  ".riv": "application/octet-stream",
};

export function serve(directory: string, libraryFile?: string) {
  return createServer(async (req, res) => {
    const path = req.url === "/" ? "/playground.html" : req.url ?? "";
    if (path === "/api/pronunciation" && directory === "dist/minister") {
      return pronunciationApi(req, res, libraryFile);
    }
    if (/^\/(?:assets\/)?[\w.-]+$/.test(path) && mime[extname(path)]) {
      try {
        const file = await readFile(`${directory}${path}`);
        res.writeHead(200, { "Content-Type": mime[extname(path)], "Cache-Control": "no-store" });
        res.end(file);
        return;
      } catch { /* Nicht erzeugte Medien liefern HTTP 404. */ }
    }
    res.writeHead(404).end();
  });
}

export const server = serve("dist/minister");

if (import.meta.main) {
  server.listen(4177, "127.0.0.1", () => console.log("http://127.0.0.1:4177/"));
}
