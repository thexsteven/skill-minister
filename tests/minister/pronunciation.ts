import { renameSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import { entry, hash, library, libraryPath, readLibrary, rulesFor } from "../../scripts/pronunciation.ts";
import { cached, pronunciation, segmentKey, synthesize } from "../../scripts/voice.ts";

const request = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), revision: z.string(), term: z.string().nullable(), entry }),
  z.object({
    action: z.enum(["listen", "approve"]), revision: z.string(), term: z.string(),
    alias: z.string(), text: z.string().trim().min(1).max(280), key: z.string().optional(),
  }),
]);

export async function pronunciationApi(req: IncomingMessage, res: ServerResponse, file = libraryPath) {
  function send(status: number, body: unknown) {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify(body));
  }
  const port = req.socket.localPort;
  const host = req.headers.host;
  if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return send(403, {});
  try {
    const entries = readLibrary(file);
    const revision = hash(entries);
    if (req.method === "GET") return send(200, { entries, revision });
    if (req.method !== "POST" || req.headers.origin !== `http://${host}` ||
        req.headers["content-type"] !== "application/json") return send(403, {});
    let body = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 16384) return send(413, { error: "Eingabe zu lang." });
    }
    const input = request.parse(JSON.parse(body));
    const previous = entries.find(e => e.term === input.term);
    if (revision !== input.revision || (!previous && input.term !== null)) {
      return send(409, { error: "Bibliothek geändert. Bitte neu laden." });
    }
    let audio: string | undefined;
    let key: string | undefined;
    let duration: number | undefined;
    if (input.action === "save") {
      const next = input.entry;
      const same = previous && ["term", "language", "pronunciation", "ipa"].every(
        k => Reflect.get(previous, k) === Reflect.get(next, k));
      for (const variant of next.variants) {
        const old = previous?.variants.find(v => v.alias === variant.alias);
        variant.status = same && old ? old.status : "draft";
      }
      if (previous) entries[entries.indexOf(previous)] = next;
      else entries.push(next);
      library.parse(entries);
    } else {
      const selected = previous?.variants.find(v => v.alias === input.alias);
      const rule = { term: input.term, alias: input.alias };
      if (!previous || !selected) return send(400, { error: "Unbekannte Variante." });
      const rules = rulesFor(entries.filter(e => e !== previous));
      rules.push(rule);
      rules.sort((a,b) => b.term.length - a.term.length || a.term.localeCompare(b.term, "en"));
      if (!pronunciation(input.text, rules).parts.some((p,i) => i % 2 && p.original === input.term)) {
        return send(400, { error: "Bitte die Originalschreibweise als eigenes Wort verwenden." });
      }
      key = segmentKey(input.text, rules);
      if (input.action === "listen") {
        const take = await synthesize(input.text, 0.5, rules);
        audio = take.audio_base64;
        duration = take.alignment.character_end_times_seconds.at(-1);
        if (selected.status === "draft") selected.status = "tested";
      } else {
        if (input.key !== key || !cached(key)) return send(409, { error: "Variante erst anhören." });
        for (const v of previous.variants) if (v.status === "approved") v.status = "tested";
        selected.status = "approved";
      }
    }
    if (hash(readLibrary(file)) !== revision) return send(409, { error: "Bibliothek geändert. Bitte neu laden." });
    if (hash(entries) !== revision) {
      writeFileSync(`${file}.tmp`, `${JSON.stringify(entries, null, 2)}\n`);
      renameSync(`${file}.tmp`, file);
    }
    return send(200, { entries, revision: hash(entries), audio, key, duration });
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof z.ZodError) {
      return send(400, { error: "Bitte Felder, Sprachcode, doppelte Begriffe und Aliase prüfen." });
    }
    const message = error instanceof Error && error.message.startsWith("ElevenLabs HTTP")
      ? error.message : "Datei oder ElevenLabs nicht verfügbar.";
    return send(502, { error: message });
  }
}
