# Von der Idee zur Auswertung

## Eine Folge beginnen

Unter `episodes/EP-0001/` zunächst nur `episode.json` anlegen. Die ID muss
dem Ordnernamen entsprechen. Die folgende **Beispielbelegung** zeigt eine frühe
Idee. Thema, Sprache, Format und Zielplattform bestimmt der Creative Director.

```json
{
  "id": "EP-0001",
  "title": "Was passiert beim Speichern?",
  "topic": "Dateien und Arbeitsspeicher",
  "format": "short",
  "language": "de",
  "platforms": ["youtube"],
  "status": "idea",
  "sources": [],
  "scenes": [],
  "publishedOn": null,
  "review": {
    "facts": false,
    "rights": false,
    "technical": false,
    "creative": false
  }
}
```

Nach jeder Änderung `npm run validate` ausführen. Das
[Schema](../../scripts/episode.ts) definiert die zulässigen Werte. Sprache als
zweistelligen Code mit optionaler Region angeben, etwa `de` oder `de-DE`.
Eine Folge ist ein `short` oder `explainer` für mindestens eine Plattform
aus `youtube`, `instagram` und `tiktok`. Das Format `test` ist für
[EP-0000](../../episodes/EP-0000/episode.json) reserviert.

## Produktionsschritte

Der Status beschreibt den aktuellen Arbeitsschritt. Nur tatsächlich benötigte
Dateien anlegen. Bei Änderungen betroffene Prüfergebnisse zurücksetzen.

| Status | Arbeit und überprüfbares Ergebnis |
| --- | --- |
| `idea` | Zielgruppe, Frage und Lerneffekt festlegen. Thema und Format abstimmen. |
| `research` | In research.md je Aussage Quelle, Fundstelle, Abrufdatum und Einschränkungen notieren. In sources je Quelle title und url eintragen. |
| `script` | In script.md Einstieg, Beispiel, Erklärung und Schluss ausarbeiten. Vereinfachungen und überprüfbare Fakten unterscheiden. |
| `storyboard` | Die Reise nach der [Creative Bible](../../brand/creative-bible.md) planen. In storyboard.md Timing, Bild, Sprechertext und Bewegung pro Einstellung festhalten. Für den Minister die [Character Bible](../../brand/character-bible.md) anwenden und die [Sturzframes](../minister.md) in der Folge sichern. Vor der Produktion kreativ abstimmen. |
| `voiceover` | Für neue Folgen die [Standardstimme](../../scripts/voice.ts) und [Sprechregie](../../brand/character-bible.md) verwenden. Fachbegriffe in der [Pronunciation Library](../pronunciation.md) im Satz prüfen und freigeben. Freigegebene Aufnahme mit Zeitmarken lokal ablegen. Nutzungsrechte, Aussprache und Dauer prüfen. |
| `animation` | Freigegebene Figur und vorhandene Bewegungen verwenden. Schlüsselposen und Übergänge mit dem Storyboard vergleichen. |
| `composition` | Szenen in der gewünschten Reihenfolge in scenes eintragen. HTML, SVG und lokale Medien zusammenführen. |
| `rendering` | Mindestens eine Szene erforderlich. Erst prüfen und sichten, dann den beauftragten Entwurf nach exports/ rendern. |
| `review` | Befunde mit Timecodes, Korrekturen und Freigaben in review.md festhalten. Technische und kreative Prüfung getrennt behandeln. |
| `published` | Erst nach ausdrücklicher Veröffentlichungserlaubnis und tatsächlicher Publikation Datum und Plattformlinks dokumentieren. |
| `analytics` | Reichweite, Wiedergabedauer, Zuschauerfragen und nächste Hypothese samt Messzeitraum in der Folge auswerten. |

## Szenen und Prüfgrenzen

Eine Szene ist zunächst ein eigenständiges HyperFrames-Projekt unter
`scenes/<name>/`. Die Einträge `file` und `assets` sind relative Pfade
ab dem Episodenordner. Verwende für Namen ASCII-Buchstaben, Ziffern, Bindestrich
und Unterstrich, für Pfade Schrägstriche. Im HTML beziehen sich Medienpfade
auf die HTML-Datei. Im Test verweist der Eintrag `scenes/smoke/ruler.svg`
daher auf dasselbe Bild wie `src="ruler.svg"` im HTML.

`npm run validate` prüft deklarierte lokale Dateien. Dynamische Referenzen
und die inhaltliche Richtigkeit einer Quelle lassen sich damit nicht prüfen.
Die npm-Vorschau und der automatisierte Render betreffen nur EP-0000. Für eine
neue Szene den Pfad im folgenden, mit EP-0000 ausführbaren Beispiel ersetzen.

```sh
npx hyperframes check episodes/EP-0000/scenes/smoke --strict
npx hyperframes preview episodes/EP-0000/scenes/smoke
```

Nach der Sichtung den Entwurf in einem zweiten Terminal oder nach Beenden der Vorschau rendern und prüfen.

```sh
npx hyperframes render episodes/EP-0000/scenes/smoke --quality draft --output exports/EP-0000-smoke.mp4
ffprobe -v error -show_streams -show_format exports/EP-0000-smoke.mp4
```

Mehrere Szenen werden derzeit einzeln gerendert. Einen gemeinsamen Master erst
mit dem Pilot-Storyboard entwerfen. Vor einer Veröffentlichung alle vier
Prüfungen abschließen. `facts` steht für belegte Aussagen, `rights` für
geklärte Medienrechte, `technical` für den geprüften Export und `creative`
für die persönliche kreative Freigabe. Die Werte lösen keine Aktionen aus.
`publishedOn` bleibt bis zur Publikation null und enthält danach das tatsächliche
Datum als YYYY-MM-DD. Die Auswertung behält das Veröffentlichungsdatum bei.
