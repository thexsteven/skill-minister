# Sieben technische Spikes für die Pilotproduktion

**Lokale GitHub-Issue-Entwürfe · 16.12.2026 · noch nicht durchgeführt.**
Jeder Abschnitt ab SM-01 ist ein eigenständiges Issue. Die Kürzel dienen als
lokale Referenz. Nach Freigabe des Remotes die Abhängigkeiten durch GitHub-Links
ergänzen. Keine Veröffentlichung, kein Kauf und keine Live-Synthese durch
das Anlegen eines Issues.

Gemeinsame Grundlage sind die [Testszene mit Sollzeiten](../architecture/timeline.md),
die [Entscheidung](../decisions/001-production-stack.md) und die
[Quellenprüfung](references.md). Pro Versuch einen kurzen `feat/*`-Branch
vom geprüften Stand abzweigen. Dafür nur die jeweils nötigen Abhängigkeiten
verwenden. Am Ende Befehl, Versionen, Eingabe-Hashes, Soll/Ist, Abweichung
und Empfehlung im Issue festhalten. Ein dokumentiertes Scheitern ist ein
Versuchsergebnis. Es zählt nicht als bestandene technische Abnahme.

| Reihenfolge | Priorität | Arbeit | Startbedingung |
| --- | --- | --- | --- |
| 1 | P0 | SM-01 Offline-Daten, SM-03 Figur | Beide unabhängig startbar |
| 2 | P0 | SM-02 Untertitel, SM-04 Einbettung | Jeweils SM-01 offline bzw. SM-03 |
| 3 | P0 | SM-05 Reproduzierbarkeit | SM-04 |
| 4 | P1 | SM-06 Synchronität | SM-02 und SM-05 |
| 5 | P2 | SM-07 Engine-Vergleich | Gemeinsame Messszene aus SM-06 |

P0 klärt technische Blocker, P1 belegt die gemeinsame Produktion, P2 entscheidet
über eine mögliche Alternative. Den Live-Teil von SM-01 erst nach Freigabe
ausführen. Der synthetische Pfad erlaubt alle anderen Offline-Versuche.
Für eine Freigabe des realen Sprachworkflows bleiben SM-01 und SM-06 mit
echter Sprache erforderlich.

## SM-01 · P0 · ElevenLabs-Audio und Zeichenzeiten als zusammengehörigen Take prüfen

`feat/elevenlabs-timing` · unabhängig · vorgeschlagenes Zeitlimit 2 Stunden

Kann die Ausgabe des [Timestamp-Endpunkts](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps)
die gesprochenen und angezeigten Wörter zuverlässig verbinden? Einen lokalen
Antwortdatensatz mit synthetischem Audio für „Eins. Zwei.“ anlegen. Eine zweite
Probe enthält „12“ und „zwölf“. Nur die Verarbeitung dieser Antworten bauen.

- [ ] Offline-Test ohne Schlüssel und Netzwerk dekodiert das Audio und prüft
  die Laufzeit. Wortgrenzen der ersten Probe liegen bei 500/1100 und
  2200/2800 ms. Der normalisierte Zahlentext bleibt separat nachvollziehbar.
- [ ] Null-Alignment, ungleiche Arraylängen, rückläufige Zeiten und kaputtes
  Audio liefern je einen verständlichen Fehler. Kein automatischer Neuversuch.
- [ ] Zweiter Durchlauf mit identischen Daten erzeugt dieselben Wortzeiten.
  Ein geänderter Audio-Hash verwirft die bisherige Zuordnung.
- [ ] **Separater Live-Nachweis.** Nur nach Zustimmung zu Text, Stimme,
  Modell, Datenübertragung und Kosten einen kurzen deutschen Take anfordern.
  Laufzeit, erste und letzte Wortgrenze, Aussprache und Abweichungen lokal
  prüfen. Ohne Freigabe offen lassen. Keine Secrets oder Rohantworten im Issue.

## SM-02 · P0 · Aus Zeichenzeiten lesbare Untertitel und SRT erzeugen

`feat/timestamp-captions` · braucht SM-01 offline · 2 Stunden

Eine Funktion bildet Wortspannen und daraus Anzeigegruppen. Die HTML-Vorschau
und der SRT-Export verwenden dieselbe Liste. Kein zusätzlicher Transkriptionsdienst.

- [ ] „Eins.“ erscheint von `00:00:00,500` bis `00:00:01,100`, „Zwei.“
  von `00:00:02,200` bis `00:00:02,800`. Die Pause enthält keinen Text.
- [ ] Tests für Umlaute, Satzzeichen, mehrere Leerzeichen, „12“ und „zwölf“
  erhalten den Anzeigetext und melden uneindeutige Zuordnungen.
- [ ] UTF-8-SRT mit fortlaufenden Nummern lässt sich erneut einlesen.
  Alle Zeiten stimmen auf 1 ms mit den Anzeigegruppen überein, liegen im
  Audiofenster und überlappen sich nicht.
- [ ] Maximal zwei Zeilen im Testformat. Zu lange Wörter oder zu kurze
  Lesedauer als Prüffall sichtbar machen. Keine stille Textkürzung.

## SM-03 · P0 · Rive-Platzhalter mit drei steuerbaren Zuständen evaluieren

`feat/rive-states` · unabhängig · 3 Stunden

Eine eigene geometrische Testfigur in einem lokalen Canvas zwischen `idle`,
`speaking` und `emphasis` wechseln lassen. Die Zustandsmaschine isoliert
testen. Noch keine Render-Engine einbinden.

- [ ] Herkunft und Nutzungsrechte der .riv sowie Runtime-Version, Bindungsnamen
  und mögliche Exportbeschränkungen dokumentieren. Keine Markenentscheidung.
- [ ] Ein lokales Testprogramm spielt die sechs Abschnitte ab. Geschlossene
  Mundlinie, offene Mundform und Betonung sind visuell unterscheidbar.
  Bilder an den Frames 0, 15, 33, 60, 66 und 84 belegen alle Wechsel.
- [ ] Ein Neustart reproduziert den Ausgangszustand. Eine fehlende Bindung
  meldet den Namen. Nach dem Entladen bleibt keine aktive Animationsschleife.
- [ ] Aufwand für eine geänderte Geste erfassen. Bei fehlender exportierbarer
  Testdatei den Blocker benennen. Eine SVG-Simulation belegt keine Rive-Funktion.

## SM-04 · P0 · Rive im HyperFrames-Export framegenau zeichnen

`feat/rive-hyperframes` · braucht SM-03 · 3 Stunden

Eine zusätzliche lokale HTML-Testkomposition mit der Testfigur und einem
Framezähler anlegen. Zuerst den Zeitpfad über `hf-seek` messen. Die
[Implementierung](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/packages/core/src/runtime/adapters/seek-dispatch.ts)
ist ein Prüfpunkt für Version 0.10.46, keine garantierte Rive-Schnittstelle.

- [ ] Studio und CLI getrennt prüfen. Ereigniszeit, abgeschlossene Zeichnung
  und tatsächlich sichtbarer Frame stimmen an 0, 15, 59, 60, 66 und 119 überein.
- [ ] Ein künstlich verzögerter lokaler Ladevorgang erzeugt kein leeres erstes
  Bild. Fehlendes WASM stoppt den Versuch mit verständlicher Diagnose.
- [ ] Bei gesperrtem externem Netz werden lokale .riv, WASM und Fonts geladen.
  Strikter HyperFrames-Check besteht. Das MP4 enthält alle 120 Frames.
- [ ] Fehlt der Zeitimpuls oder nimmt die Engine zu früh auf, reproduzierbaren
  Minimalfall und betroffene Betriebsart festhalten. Keine produktive
  Integration auf Basis einer laufenden Echtzeituhr freigeben.

## SM-05 · P0 · Reproduzierbarkeit bei Sprüngen und Wiederholungen messen

`feat/render-determinism` · braucht SM-04 · 2 Stunden

Eine sequenzielle Referenz aufzeichnen. Anschließend die gleiche Komposition
in anderer Reihenfolge und in frischen Prozessen anfordern. Für die Audioprüfung
die synthetische PCM-Spur unverändert unterlegen.

- [ ] Browser, FFmpeg, Engine, Rive, GPU-Modus, Fonts, Eingabe-Hashes und
  Workerzahl stehen im Messprotokoll. Drei Läufe mit jeweils einem Worker.
- [ ] Alle 120 RGBA-Hashes je Lauf und die PCM-Prüfsummen vor dem Encoding
  stimmen auf demselben System überein. Das Messverfahren verwendet rohe
  Pixel und Samples ohne Datei-Metadaten.
- [ ] Die Reihenfolge `0, 66, 15, 119, 60, 60, 0` liefert bei jedem Abruf
  die Referenzpixel des Zielframes. Zusätzlich zwei Worker testen und das
  Ergebnis separat ausweisen.
- [ ] Die MP4-Dateien dekodieren. Bei Abweichungen ersten betroffenen Frame
  oder Sample und Differenzbild bzw. Zeitversatz angeben. Unterschiedliche
  Container-Hashes allein entscheiden den Test nicht.

## SM-06 · P1 · Stimme, Mundbewegung, Untertitel und Schnitt gemeinsam messen

`feat/scene-sync` · braucht SM-02 und SM-05 · 3 Stunden

Eine einzige durchgehende Tonspur mit zwei Einstellungen rendern. Zuerst die
kalibrierten Signale verwenden, danach einen freigegebenen Take aus SM-01.
Die Auswertung erfolgt am dekodierten Ergebnis.

- [ ] Video hat 120 Frames bei 30 fps. Die zweite Einstellung beginnt auf
  Frame 60. Kein Neustart der Tonspur am Schnitt.
- [ ] Tonbeginn per Signalvergleich im dekodierten PCM bestimmen. Gegenüber
  dem jeweiligen Beginn bei 500 und 2200 ms weichen Mund, Text und Ton
  paarweise höchstens einen Frame ab. Messwerte in ms und Frames angeben.
- [ ] Frames 14/15, 32/33, 59/60, 65/66 und 83/84 als Kontaktübersicht
  prüfen. Die Lücke enthält keinen Untertitel. Der separate Offset-Test bei
  2202 ms beginnt auf Frame 67.
- [ ] **Mit echter Sprache.** Erste und letzte Wortgrenze anhand des
  Take-Alignments prüfen, Ton und Text gemeinsam anhören bzw. lesen.
  Fehlbetonungen und wahrgenommenen Versatz mit Timecode dokumentieren.
  Dieser Teil bleibt ohne Take offen. Keine Aussage über Phonem-Lippensynchronität.

## SM-07 · P2 · HyperFrames und Remotion mit derselben Szene vergleichen

`feat/renderer-comparison` · braucht SM-06 offline · 4 Stunden

Nur einen kleinen Remotion-Einstieg ergänzen. Gleiche lokale Rive-Funktion,
Dateien, Zeitdaten, Schrift, Auflösung und Bildrate. Keinen linearen Clip
gegen eine Zustandsmaschine messen. Vergleich mit einem Worker, gleichem
Rechner, gleicher Ausgabeart und protokollierten Codec-Einstellungen.

- [ ] Versionen und Eingabe-Hashes gegenüberstellen. Unterschiede bei Browser,
  GPU oder Codec ausdrücklich vermerken. Keine Laufzeitdownloads.
- [ ] Die in SM-05 und SM-06 festgelegten Sprung-, Bild- und Audioprüfungen
  je Engine ausführen. Bildausschnitte an denselben Grenzen vergleichen.
  Pixelgleichheit wird innerhalb derselben Engine gemessen.
- [ ] Pro Engine einen Kaltstart und drei warme Render messen. Median der
  warmen Laufzeiten, Zeit bis zur ersten Vorschau und Aufwand für dieselbe
  Änderung eines Untertitels einschließlich erneuter Sichtung erfassen.
- [ ] Bedienbarkeit, Fehlersuche, neue Abhängigkeiten und Lizenzfolgen
  gegenüberstellen. Rohwerte und Empfehlung festhalten. Bei ähnlichem
  Ergebnis HyperFrames behalten. Nur bei belegtem Vorteil und bestandenen
  Qualitätsprüfungen eine Wechselentscheidung vorbereiten.
