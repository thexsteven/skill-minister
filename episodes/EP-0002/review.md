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

## Offene Sichtung

In der separaten Layoutstudie lagen zunächst Punkte hinter Schubladen.
Jetzt werden alle Werte vor dem Regal gezeichnet. Die Übersicht zeigt
dieselben vier Werte im Archiv und auf dem Grafana-Monitor.
Creative Director prüft Gang, Komik, Aussprache, Lesbarkeit und Farbwahl.
Langfassung, Installation der Beispielumgebung, Rechteprüfung und
Veröffentlichung sind offen.
