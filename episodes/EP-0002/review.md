# Sichtung des Piloten · 17.12.2026

Interner Entwurf. 41,5 Sekunden, 1920 × 1080, 30 fps. Die [Aufnahme](script.md)
vollständig abgehört. HyperFrames-Bilder, zwölf Stichproben der finalen MP4,
Detailbild der Landung und Ton rund um den Aufprall geprüft.

| Zeit | Befund |
| --- | --- |
| 0–7,2 s | Schritte durch unterschiedlich große Maschinen, Halt am Ofen. Der Standfuß bleibt rechnerisch am Bodenpunkt. Der hochgezogene Schritt ist deutlich asymmetrisch. |
| 8,9–13,6 s | Temperatur und JSON zeigen denselben Wert. Die Sendung verdeckte in der ersten Probe den Sensor. Die höhere Anzeige lässt beim Verpacken mehr Platz. |
| 17,63–19,43 s | Im ersten Export saß der Stoß am Ende der Sprechpause. Den Sturz um zehn Bilder versetzt. Jetzt fällt er mitten in „das sogenannte Topic“. Die Nase liegt in Bild 540–555 auf, dann geht er weiter. Das Paket bewegt sich die ganze Zeit. |
| 23–28,3 s | Der Blick folgt der Sendung durch das MQTT-Tor in die Maschine. Die Beschriftung am Tor ist während der Durchfahrt vollständig zu sehen, beim Ein- und Austritt angeschnitten. |
| 31,9–40,3 s | Beide Empfänger zeigen das Topic. Die getrennten Wege und Ergebnisse sind sichtbar. Die verkleinerten Paketaufdrucke beim Verteilen sind in kleiner Ansicht schwer lesbar. Die große Fassung steht vorher am Band. |

## Technik

- Rive CLI 1.15.0 verifiziert das bestehende RML. Die Figur und ihre
  gespeicherten Animationen bleiben unverändert. HyperFrames 0.10.46
  prüft die randfüllende Szene im strengen Modus. Canvas-Schrift und
  Kontrast wurden stichprobenartig visuell beurteilt.
- 16 verglichene Bildpaare bei Vorwärts- und Rückwärtssprüngen pixelgleich.
  FFmpeg liefert 1.245 verschiedene Bildprüfsummen bei 384 × 216.
  Standbein und Gelenkwinkel über vollständige Schrittfolgen geprüft.
- H.264 und AAC je 41,5 Sekunden. Stoß bei 18,000 s, keine Übersteuerung,
  −19,1 LUFS integriert, −4 dBTP. Die Korrelation mit der separaten
  Sprachspur bestätigt den ungeschnittenen Ton auch beim Aufprall.
- `npm run check`, `npm run smoke`, `npm run minister:render`,
  `npm run pilot:test` und `npm run pilot:render` bestanden.
  Die technischen Ergebnisse gelten für die geprüften Szenen.

## Aussprachekorrektur · 17.12.2026

Der Creative Director hat die 3,28 Sekunden lange Satzprobe „Über MQTT geht
die Nachricht an Mosquitto.“ und den Neurender freigegeben. Die Buchstaben
klingen englisch. Bei der [Pronunciation Library](../../docs/pronunciation.md)
kam der lokale Alias zum Einsatz. Die Basisaufnahme blieb unverändert.

| Zeit | Prüfung des aktualisierten Piloten |
| --- | --- |
| 18,000 s | Der Stoß liegt weiterhin auf Bild 540. Der automatische Test bestätigt den Nasenkontakt bis Bild 555 und das durchgehende Voiceover. |
| 22,912–27,168 s | Genau ein Satzfenster wurde ersetzt. Die PCM-Daten vor und nach dem Fenster sind bytegleich mit der vorherigen Sprachspur. Die Regiezeiten der Umgebung blieben unverändert. |
| 23,393–26,673 s | Die verwendete MP3 ist bytegleich mit der freigegebenen Probe. Im finalen Video den Satz mit beiden Übergängen abgehört. VTT und Tor zeigen MQTT. 65 geänderte Mundbilder, alle im Satzfenster. |

Der aktualisierte Export hat 1.245 Bilder, 41,5 Sekunden, −19,2 LUFS
integriert und −4 dBTP ohne Clipping. 16 Bildpaare bei Vorwärts- und
Rückwärtssprüngen waren pixelgleich. Keine weitere Sprachsynthese beim Render.

## Vollfassung · 17.12.2026

Der [Creative Review mit Timecodes](creative-review.md) bewertet den fertigen
Schnitt und priorisiert die nächsten Änderungen.

Der Creative Director hat den aktualisierten Pilot einschließlich des
MQTT-Satzes kreativ freigegeben. Der Stand `f2dc479` liegt mit Film, Ton,
Untertiteln, Drehbuch und Prüfsummen in `exports/EP-0002/approved-f2dc479/`.
SHA-256 der unveränderten Pilot-MP4
`B646088EEDF3138CD06BC4733991F355FE71A9B04B33E58E1C8A57D9AB240D71`.

Aus dem vertonten Einstieg und dem Anschlussplan entstand das
[Drehbuch](drehbuch.md). Die ersten 1.245 Bilder nutzen die ursprüngliche
Regie und die identische PCM-Sprachspur. Zehn Anschlussaufnahmen aus
[chapters.json](chapters.json) mit Captain Comedy, Eleven v3, Deutsch und
Stabilität 0,5. Alle Anschlussaufnahmen abgehört. Für diese Folge die
getesteten Varianten „Influx Dee Bee“ und „Linnaks“ genutzt. Das erste
„DB“ klang deutsch. Die drei betroffenen Passagen neu aufgenommen und
nachgehört. Der Status im Wörterbuch bleibt „getestet“.

### Schnitt und kreative Sichtung

Der vollständige Rohschnitt unter `exports/EP-0002/rough.mp4` dient mit
800 × 450 Pixeln und fünf Bildern pro Sekunde der Timingkontrolle. Anhand
von Bildfolgen und Tonpassagen geprüft. Die Endfassung enthält die
folgenden Korrekturen und das fertige Sounddesign.

| Zeit | Beobachtung und Entscheidung |
| --- | --- |
| 00:00–00:04 | Das einzelne „ist?“ hatte nur 320 ms. Untertitel an Sinnabschnitten geteilt und neu umbrochen. |
| 00:18,0 und 00:23–00:27 | Der erste Sturz liegt im Satz über das Topic. Das Paket rollt weiter. Das englisch buchstabierte MQTT im Export abgehört. |
| 00:41,5–00:59,9 | Untere Kopie, JSON und Zahlenfeld bilden denselben Weg. Das kleine Etikett lässt sich bei der Fahrt nur eingeschränkt lesen. Das Display wiederholt es groß. |
| 01:04–01:11 | Zur Bewertung „Poetisch wertvoll“ näher an das Gesicht gefahren. Der zweite Sturz bei 01:09,4 lässt die Prüfanzeige frei. |
| 01:15,6–01:54,4 | Uhr und Stempel zeigen Ankunft um 09:03. Nahaufnahme der Schubladen zurückgenommen, damit der Minister beim Lesen ganz im Bild bleibt. |
| 01:54,4–02:21,5 | Den angeschnittenen Minister beim Knick aus der Detailaufnahme genommen. Bild und Tonfolge folgen dem Abstieg von 85 auf 84. Die Bilanz bleibt +6 °C. |
| 02:21,5–02:45,6 | Lüftungswand und Kabel markieren den Wechsel in den Serverraum. Kontakt bei 02:37,6. Der Container schwebt ab, die 87 bleibt auf dem Volume. |
| 02:45,6–03:18,8 | Den Stempel auf den Dateinamen verlegt, damit die Haken lesbar bleiben. Fünf Dienste und ein gemeinsamer Linux-Kern sind sichtbar. |
| 03:18,8–03:44,4 | Schloss, Hostname und Rückweg beim Proxy. Kontakt bei 03:33,3. Pflanze und Holzrahmen setzen das Büro räumlich ab. |
| 03:44,4–04:10 | Eigene Pfeile für Abfrage und Antwort. Die Übersicht ist auf kleinen Displays die dichteste Stelle. Die vorherigen Einzelansichten tragen die Erklärung. Den Schlussausschnitt für die 87 und den Brief erweitert. |

### Technische Abnahme

- HyperFrames 0.10.46. H.264, 1920 × 1080, 30 fps, 7.500 Bilder,
  250,000 s. AAC Stereo, 48 kHz, ebenfalls 250,000 s. Der Capture-Browser
  musste nach dem letzten Bild vom Renderer beendet werden. Der Render
  schloss erfolgreich ab. Den gesamten Film mit FFmpeg fehlerfrei dekodiert.
  Keine erkannten Schwarzbilder ab 70 ms oder Standbilder ab 500 ms bei
  der Prüfung in 384 × 216. Stichproben der MP4 an allen vier Kontakten,
  den Übergängen und im Finale gesichtet.
- −19,2 LUFS integriert, 2,6 LU Dynamikumfang, −3,3 dBTP. Keine erkannte
  Stille von mindestens 1,2 s unter −55 dB. Stimme mit der unveränderten
  Zeitachse verglichen. Korrelation über 0,999 in der Sekunde vor und nach
  jedem Stoß. Nach Abzug der Sprachspur liegen die vier Korrelationen mit
  dem Stoßsignal bei 0,948 / 0,973 / 0,968 / 0,974 auf den Sollbildern
  540 / 2082 / 4728 / 6399. Diese Stellen und den Ausklang abgehört.
- 87 nummerierte SRT-Einträge ohne Überschneidungen, jeweils höchstens
  zwei Zeilen à 36 Zeichen, mindestens 800 ms. Textgleich mit der
  Sprechfassung ohne Regieanweisungen. 27 Bildpaare bei gezielten
  Vorwärts- und Rückwärtssprüngen pixelgleich. Der erneute lokale Bau
  reproduzierte HTML, Sprachspur, Zeitmarken und SRT bytegleich.
- `npm run check` mit 32 Tests, `npm run smoke`, `npm run pilot:test`,
  strikter HyperFrames-Check der Folge, separate Typ- und Lintprüfung
  der Episodenquellen und [Episodentest](verify.ts) bestanden.
  Der Rauchtest allein prüft nur EP-0000.
- Die drei Hochformatclips mit eingebrannten Untertiteln vollständig
  dekodiert. Je ein Kontrollbild bei 360 × 640 sowie alle drei
  Thumbnail-Entwürfe verkleinert geprüft. Die Videos enthalten 1.245,
  813 und 723 Bilder bei 1080 × 1920 und 30 fps. Beim MQTT-Clip endet
  der AAC-Stream rund 15 ms nach dem Bild, innerhalb einer Bilddauer.

### Vor öffentlicher Veröffentlichung

[Quellen und Modellgrenzen](research.md) sowie [Rechtenachweis](../../assets/README.md).
Die Sichtung der MP4 war stichprobenartig. Die kreative Endabnahme,
Auswahl des Vorschaubilds und Bestätigung der Nutzungsrechte durch den
Creative Director bleiben offen. Kein Upload und keine Veröffentlichung.
