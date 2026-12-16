# Eine Zeitbasis für Sprache, Figur und Bild

**Versuchsaufbau, noch nicht implementiert.** Die Datei beschreibt die kleinste
gemeinsame Eingabe für die [Technologieentscheidung](../decisions/001-production-stack.md).
Die Testszene bleibt getrennt von EP-0000. Sie benötigt keine neue Episoden-ID.

## Vom Take zur Szene

1. **Aufnahme.** Nach Freigabe liefert
   [ElevenLabs mit Zeitmarken](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps)
   über `POST /v1/text-to-speech/{voice_id}/with-timestamps` das Feld
   `audio_base64` und optional `alignment` und `normalized_alignment`.
   Audio dekodieren, Container und Dauer prüfen. Eingabetext, Modell, Stimme,
   Einstellungen und Audio-Prüfsumme lokal dem Take zuordnen. Kein Schlüssel im Protokoll.
2. **Wortgrenzen.** `alignment` bezieht sich auf den Ausgangstext,
   `normalized_alignment` auf dessen normalisierte Form. Jeweils die drei
   Arrays `characters`, `character_start_times_seconds` und
   `character_end_times_seconds` gemeinsam lesen. Gleiche Längen, endliche
   aufsteigende Zeiten, gültige Intervalle und Textbezug prüfen. Indizes
   beider Fassungen nie mischen. Fehlende oder widersprüchliche Daten mit
   Ursache melden. Keine Zeiten schätzen und keinen neuen Take automatisch anfordern.
3. **Anzeige.** Aus dem Original-Alignment Wortspannen vom ersten bis zum
   letzten Zeichen bilden. Interpunktion am Wort halten. Bei „12“ und „zwölf“
   die Zuordnung zur gesprochenen Fassung prüfen. Abweichungen zur Sichtung
   markieren. Eine Anzeigekorrektur darf die Tonspur unverändert lassen.
   Gesprochene Änderungen erfordern einen neuen Take und neue Zeitmarken.
4. **Komposition.** Einmal aus den Wortspannen Untertitelblöcke und
   Sprechintervalle erzeugen. Vorschau, SRT und beide Renderer lesen dieselben
   Zeiten. Ein Sprechzustand ist noch keine lippensynchrone Phonemanimation.
   Gesten und Szenenwechsel bleiben explizite Storyboard-Entscheidungen.
5. **Kontrolle.** Eingabeprüfsummen mit dem Export festhalten. Bei geändertem
   Audio die abgeleiteten Zeiten verwerfen. Vor der Freigabe die dekodierte
   MP4 prüfen und den geprüften Dateihash in review.md festhalten.

## Messbare Testszene

Vier Sekunden, 640 × 360 Pixel, konstant 30 fps. Die zwei Einstellungen liegen
in **einer** Komposition, damit die Tonspur über den Schnitt hinweg durchläuft.
Lokales PCM mit 48 kHz, ein festes Schrift-Asset mit geklärten Rechten und
eine geometrische Figur mit zwei Augen und beweglicher Mundlinie verwenden.
Der synthetische Tontest enthält zwei kurze, unterscheidbare Signale mit
definiertem Beginn. Er prüft die technische Synchronität. Sprachverständlichkeit
und tatsächliche ElevenLabs-Zeiten brauchen später einen freigegebenen Take.

| Zeit in ms, Ende exklusiv | Frames inklusive | Bild | Ton und Text | Figur |
| --- | --- | --- | --- | --- |
| 0–500 | 0–14 | A | Stille | idle |
| 500–1100 | 15–32 | A | Signal 1, „Eins.“ | speaking |
| 1100–2000 | 33–59 | A | Stille | idle |
| 2000–2200 | 60–65 | B | Stille | emphasis |
| 2200–2800 | 66–83 | B | Signal 2, „Zwei.“ | speaking |
| 2800–4000 | 84–119 | B | Stille | idle |

Alle sechs Zeilen sind synthetische Sollwerte. Beim Sprachtest die Zeitmarken
des echten Takes verwenden. Kein Dehnen des Tons auf die Tabelle.

### Zeitrechnung

- Take-Zeiten einmal von Sekunden in ganzzahlige Millisekunden runden.
  Für die Episode gilt `t = Szenenstart + Take-Start in der Szene + Wortzeit`.
  Im Versuch liegt der durchgehende Take bei null auf der Master-Zeitachse.
  Der Wechsel zu B setzt die Uhr nicht zurück.
- Frame `f` zeigt den Zeitpunkt `f / fps` in Sekunden. Ein Intervall
  `[startMs, endMs)` beginnt bei `ceil(startMs × fps / 1000)` und endet
  vor `ceil(endMs × fps / 1000)`. Keine gerundeten Framedauern aufsummieren.
  Zu kurze Textintervalle zum Review markieren. Ton bleibt samplegenau.
- Kontrollfall für Rundung und Offset außerhalb des Rasters. 2000 ms Szenenstart
  plus 125 ms Take-Start plus 77 ms Wortzeit ergeben 2202 ms. Der erste
  sichtbare Frame ist 67. Ein erneuter Offset wäre ein Fehler.

## Rive bei beliebigen Zeitsprüngen

Die [Low-Level-API](https://rive.app/docs/runtimes/web/low-level-api-usage)
entwickelt eine State Machine um eine **Zeitdifferenz** weiter. Für die
[Zustandssteuerung](https://rive.app/docs/runtimes/web/rive-parameters)
zuerst Data Binding und View Model prüfen. Die drei Zustandsnamen beschreiben
unser Testmodell. Die konkrete Bindung muss zur .riv und zur gewählten Runtime passen.

Für die kurze Referenz bei einem Sprung eine frische Instanz vom definierten
Anfang bis zum Ziel in festen Schritten simulieren. Bei Frame 0 Anfangswerte
setzen und zeichnen. Bis zur nächsten Grenze mit dem bisherigen Zustand
fortschreiten, dort neue Werte vor der Ausgabe anwenden. Zustandswechsel ohne
Überblendung testen. Auch bei wiederholtem Zielbild keine Zeit addieren.
Keine Echtzeituhr, keine zufälligen Übergänge. Ressourcen freigeben. Erst
bei nachgewiesenen Kosten über Zwischenspeicher entscheiden.

In HyperFrames zunächst [Seek-Ereignis und Abschluss des Zeichnens](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/packages/core/src/runtime/adapters/seek-dispatch.ts)
mit einem sichtbaren Framezähler prüfen. Bei asynchroner Arbeit `waitUntil`
bereits im Listener registrieren. Verfügbarkeit in Studio und CLI getrennt
belegen. In Remotion den Ziel-Frame relativ zur richtigen Sequence ablesen.
WASM, Runtime, .riv und Fonts müssen vor der Aufnahme lokal verfügbar sein.

## Was als reproduzierbar gilt

Gleiche Eingaben und festgehaltene Versionen von Browser, Runtime, Renderer,
FFmpeg, Fonts und GPU-Modus auf einem Rechner. Verglichen werden verlustfreie
RGBA-Bilder und PCM-Samples vor der Kompression. Beim MP4 zusätzlich dekodierte
Bilder, Schnittpositionen und Audioeinsätze prüfen. Eine abweichende
Container-Prüfsumme allein ist kein Bildfehler. Unterschiede zwischen Engines
oder Betriebssystemen separat als Abweichungen dokumentieren.
