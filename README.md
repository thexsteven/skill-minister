# Skill Minister – Building stuff easy with AI

Lokale Produktion von Erklärvideos über KI, Softwareentwicklung, Automatisierung
und Informatik. Der aktuelle Stand enthält einen reproduzierbaren technischen
Rendertest. Für [EP-0001 · Docker](episodes/EP-0001/auswahl.md) liegen die
[Sprechfassung](episodes/EP-0001/script.md) und die [lokale Demo](episodes/EP-0001/demo.md) vor.

## Lokal starten

Voraussetzungen sind Git, Node.js 24 ab 24.14, npm 11 und FFmpeg mit ffprobe
und H.264-Encoder im PATH. Getestet unter Windows mit Node 24.14.0, npm 11.9.0
und FFmpeg 9.0.1. Unter macOS lässt sich FFmpeg etwa mit `brew install ffmpeg`
installieren. Alle folgenden Befehle im Verzeichnis `skill-minister` ausführen.

Die Installation lässt sich vorab unter Windows und macOS im Terminal prüfen.

```sh
node --version
npm --version
ffmpeg -version
ffprobe -version
```

Anschließend die Abhängigkeiten installieren und die Testszene prüfen.

```sh
npm ci
npm run setup
npm run check
npm run smoke
npm run preview
```

`npm ci` installiert aus dem Lockfile. Das Setup lädt beim ersten Mal den
von HyperFrames vorgesehenen Chrome Headless Shell in den Benutzer-Cache.
Dafür ist Internet nötig. Es werden keine API-Schlüssel benötigt.
Die CLI kann anonyme Telemetrie senden. Zum Deaktivieren vor dem Start unter
PowerShell `$env:HYPERFRAMES_NO_TELEMETRY="1"` oder unter macOS
`export HYPERFRAMES_NO_TELEMETRY=1` setzen. Eine .env wird nicht automatisch geladen.

Die Vorschau gibt die lokale Studio-Adresse aus. Eine Vordergrundsitzung mit
Strg+C beenden. Im Hintergrund mit `npm run preview -- --background --no-open`
starten, mit `npm run preview -- --status` prüfen und mit
`npm run preview -- --stop` beenden.

| Befehl | Umfang |
| --- | --- |
| `npm run lint` | Biome für TypeScript und HyperFrames-Lint der Testszene |
| `npm run typecheck` | Typprüfung ohne Ausgabe |
| `npm test` | Episoden, synthetische ElevenLabs-Zeitmarken und SRT-Export prüfen |
| `npm run validate` | Alle episode.json, Verzeichnisnamen und deklarierten Szenen- und Assetdateien |
| `npm run build` | TypeScript nach dist/ kompilieren |
| `npm run check` | Alle obigen Prüfungen und strikter HyperFrames-Browsertest für EP-0000 |
| `npm run render` | Lokales Entwurfs-MP4 für EP-0000 nach exports/smoke.mp4 schreiben |
| `npm run smoke` | Erneut rendern, Videodaten mit ffprobe und Bildwechsel mit FFmpeg prüfen |
| `npm run preview` | EP-0000 im lokalen HyperFrames Studio öffnen |

Das Video dauert vier Sekunden und hat keinen Ton. Es nutzt 640 × 360 Pixel und H.264 mit
30 Bildern pro Sekunde. Nach 60 Bildern wechselt die türkisfarbene 01 zur
orangefarbenen 02. Beim kleinen Testbild kann der Renderer eine erneute Aufnahme
melden. Entscheidend ist die anschließende Prüfung aller 120 dekodierten Bilder.
Der Test legt weder Markenfarben noch ein späteres Ausgabeformat fest.

## Aufbau

| Ort | Verantwortung |
| --- | --- |
| [brand/](brand/identity.md) | Markenkern und nächste kreative Entscheidungen |
| [assets/](assets/README.md) | Gemeinsame Quellmedien und Rechteverzeichnis |
| [episodes/](episodes/EP-0000/episode.json) | Eine Produktion pro ID mit Metadaten, redaktionellen Dateien und lokalen Szenen |
| [scripts/](scripts/episode.ts) | Ausführbares Zod-Schema und Dateiprüfung |
| [tests/](tests/verify-render.ts) | Metadatentests und Prüfung des gerenderten Videos |
| [.agents/skills/](.agents/skills/hyperframes-production/SKILL.md) | Von Codex auffindbare Arbeitsabläufe |
| [.github/](.github/workflows/ci.yml) | CI für main und Pull Requests sowie PR-Vorlage |
| [docs/](docs/roadmap.md) | Roadmap und [Produktionsablauf](docs/workflows/production.md) |
| `exports/`, `dist/`, `.hyperframes/` | Lokale Videoausgaben, kompilierte Skripte und Werkzeugdaten, von Git ignoriert |

[AGENTS.md](AGENTS.md) regelt die Zusammenarbeit mit Agenten.
[CONTRIBUTING.md](CONTRIBUTING.md) beschreibt Branches, Commits und Review.

## Codex und HyperFrames

Öffne das Repository selbst in Codex. [Codex erkennt Skills](https://developers.openai.com/codex/skills/)
unter `.agents/skills/<name>/SKILL.md` anhand von Name und Beschreibung.
Im nächsten Turn kannst du den Skill direkt ansprechen.
`$hyperframes-production Prüfe EP-0000 und führe den lokalen Rendertest aus.`

Der eigene Skill ist versioniert. Die vier offiziellen Skills `hyperframes`,
`hyperframes-cli`, `hyperframes-registry` und `media-use` sind
in diesem Arbeitsordner lokal installiert. Sie bleiben aus Git heraus.
Bei einem frischen Klon kann Codex mit dem Skill Installer die vier gleichnamigen
Ordner aus [heygen-com/hyperframes, Tag v0.10.46](https://github.com/heygen-com/hyperframes/tree/v0.10.46/skills)
unter `.agents/skills/` installieren. Bestehende eigene Skills erhalten.
Mit `npx hyperframes skills check --dir .agents/skills --json` die vier
Einzelstatus prüfen. Für die npm-Befehle sind Codex-Skills optional.

## Character V1 in Rive

Der statische [Entwurf](assets/character-v1/scene.rml) folgt der
[Bildreferenz](assets/character-v1/reference.png). Links und rechts beziehen
sich auf die Bildseite. Rigging und Animation warten auf die Designfreigabe.
Die [Rive CLI](https://rive.app/agents) 1.15.0 prüft den Entwurf und öffnet
mit dem zweiten Befehl die lokale Vorschau.

```sh
rive assets/character-v1 --verify
rive assets/character-v1 --viewport=512x768 --fit=contain
```

Die Vorschau aktualisiert sich beim Speichern von `scene.rml`. Im Desktop-Editor
unter **skill minister → Personal Files → [character-v1](https://editor.rive.app/file/character-v1/2805511)**
im Designmodus arbeiten. Die Datei ist in `rive.yaml` verknüpft. Die Objekt-IDs
in `scene.rml` beibehalten. Die ursprüngliche SVG bleibt als Vorlage erhalten.

### Änderungen aus dem Editor übernehmen

Nach der Synchronisierung im Editor bei Bedarf mit `rive login` anmelden.
Vor [`rive pull`](https://rive.app/docs/cli/reference/commands) mit
`git status --short -- assets/character-v1` prüfen, ob lokale Änderungen
vorliegen. Diese zuerst sichern, da der Pull lokale Dateien überschreibt.
Ein erneuter Push würde umgekehrt Änderungen im Editor überschreiben.

```sh
rive pull assets/character-v1
rive assets/character-v1 --verify
rive inspect assets/character-v1 --summary
git diff -w -- assets/character-v1
npm run check
```

Die lokale Vorschau mit dem Editor vergleichen. Die CLI schreibt vier
Leerzeichen pro Ebene. Vor dem Commit die Einrückung auf zwei zurücksetzen.
Bei reinen Formänderungen nur `scene.rml` versionieren.

```sh
git add -- assets/character-v1/scene.rml
git diff --cached --check
git diff --cached -- assets/character-v1/scene.rml
git commit -m "content: refine Character V1 in Rive" -- assets/character-v1/scene.rml
```

## EP-0001 · Vollständige Folge

Die [Standardstimme](brand/identity.md) ist Arne. Für den lokalen Schnitt
wird die vorhandene Antwort mit Zeitmarken in `exports/EP-0001/arne/arne.json`
benötigt. Sie ist privat und im Git-Verlauf nicht enthalten. Die folgenden
Befehle erzeugen keine neue Sprachaufnahme. In PowerShell im Projektstamm
mit lokal installiertem HyperFrames ausführen.

```powershell
node episodes/EP-0001/film.ts
if ($LASTEXITCODE) { throw "Montage prüfen" }
foreach ($i in 0..4) {
  $dir = "dist/arne-faxamt-$i"
  npx --no-install hyperframes check $dir --strict --no-cache
  if ($LASTEXITCODE) { throw "Szene $i prüfen" }
  npx --no-install hyperframes render $dir --experimental-fast-capture=false --no-best-effort --quality looks --workers 6 --fps 30 --output "exports/EP-0001/arne/teil$i.mp4"
  if ($LASTEXITCODE) { throw "Bildteil $i prüfen" }
}
node episodes/EP-0001/master.ts
```

`film.ts` verbindet die Szene Versand mit den weiteren Einstellungen in
`film.js`. Die fünf Bildteile sind stumm. `master.ts` prüft die Bildanzahl,
schneidet die Sprachspur, mischt die Effekte und setzt die Kapitel.
Die Dateien `EP-0001-Docker-Arne.mp4`, `Arne.wav` und `Arne.srt` liegen danach
unter `exports/EP-0001/arne/`. [Storyboard](episodes/EP-0001/storyboard.md),
[Sichtung](episodes/EP-0001/review.md) und [YouTube-Text](episodes/EP-0001/youtube.md)
gehören zur Folge.

## EP-0001 · Versand

Die [25-Sekunden-Vorschau](episodes/EP-0001/storyboard.md) verwendet die
lokale ElevenLabs-Antwort mit Zeitmarken in `exports/EP-0001/take.json`.
Sie liegt außerhalb von Git. Die Montage nutzt ausschließlich diese Probe.
Aus dem Projektverzeichnis mit installierten Abhängigkeiten ausführen.

```sh
node episodes/EP-0001/versand.ts
npx --no-install hyperframes check dist/ep-0001-versand --strict --no-cache
npx --no-install hyperframes render dist/ep-0001-versand --experimental-fast-capture=false --no-best-effort --quality looks --workers 2 --fps 30 --output exports/EP-0001/Versand-Rohschnitt.mp4
```

Die separate `Versand.srt` und die Sprachprobe `Daniel.mp3` liegen neben dem Film.
Ohne Aufnahme lässt sich die Bewegung mit vorläufigen Zeiten prüfen. Dazu im
Ordner `episodes/EP-0001/scenes/versand` mit `node sound.ts` die Geräuschspur
erzeugen und dort `npx --no-install hyperframes preview` starten.

## Technische Entscheidungen

- [HyperFrames](https://hyperframes.heygen.com/quickstart) 0.10.46 ist eine
  projektlokale Entwicklungsabhängigkeit. Das Paket verlangt Node ab 22.19.
  Für die [direkte Ausführung von TypeScript](https://nodejs.org/api/typescript.html)
  und die CI verwenden wir dieselbe Node-24-Reihe. Der TypeScript-Compiler prüft
  die Typen separat. Die Testszene verwendet ausschließlich HTML, CSS, SVG und
  die zeitgesteuerten Clips von HyperFrames.
- [Zod](https://zod.dev/api) prüft JSON direkt beim Lesen. So bleiben die
  Episodendaten portabel und mit Git vergleichbar. [ffprobe](https://ffmpeg.org/ffprobe.html)
  liefert maschinenlesbare Videodaten. Systemschriften, FFmpeg und die GPU
  können je nach Rechner zu unterschiedlichen Pixeln und Dateigrößen führen.
- [Rive Web](https://rive.app/docs/runtimes/web/web-js) erst nach einem Test
  mit reproduzierbaren Zeitsprüngen bewerten. [ElevenLabs](https://elevenlabs.io/docs/api-reference/text-to-speech/convert)
  liefert vorab erzeugtes Audio nach Freigabe von
  Stimme, Datenübertragung und Kosten. [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve)
  kommt bei Bedarf nach dem Export zum Einsatz.
