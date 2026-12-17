# EP-0001 · Prüfbericht

## Phase A · Vorproduktion

16.12.2026 · Produktionsbranch content/ep-0001-docker · lokale Vorproduktion

- [Skript](script.md) mit 805 Wörtern ohne Überschriften. 5:30 Minuten sind ein
  Zielwert bei rund 146 Wörtern pro Minute inklusive Pausen. Timing und
  Fachwortaussprache vor dem Volltext mit der echten Probe überprüfen.
- Die drei Figurenblätter haben je 1536 × 1024 Pixel. Die drei [Thumbnails](auswahl.md)
  wurden auf je 1600 × 900 Pixel exportiert und bei 160 × 90 Pixeln geprüft.
  Die Bildvorlage aus dem geöffneten Gespräch diente nur zur Orientierung.
- [Fachbelege und Referenzen](research.md) ausgewertet. Das [Storyboard](storyboard.md)
  ist ein Arbeitsplan. Bildfreigabe, Stimmprobe und tatsächlicher Schnitt folgen.
- Windows, Docker Engine 29.8.0, Docker Compose v5.5.1, Linux-Container.
  Der getestete Tag python:3.13-alpine enthielt Python 3.13.18.
  Digest beim Abruf `sha256:8451adc2cf05f2fb0c76ef80e3a9f9b6866b1d20137f6d39e9dc955c41cb7f56`.
  Der Tag kann sich ändern. Die Demo arbeitet ausschließlich mit lokalen Beispieldaten.

## Prüfungen der Demo

| Zielzeit | Ausgeführte Prüfung | Ergebnis |
| --- | --- | --- |
| 02:58 | Build in getrenntem Kontext mit leerer index.html | Wie erwartet Exit 1 in Zeile 4 bei RUN test -s index.html. |
| 03:10 | docker build -t sm-fax:1 . im Demoordner | Erfolgreich. Build-Ausgabe lokal in exports/EP-0001/build.log. |
| 03:24 | Start aus [Demo](demo.md) mit -d und --rm | ID beginnt mit 9ac31198105b. Port 127.0.0.1:8181 auf 8000/tcp. |
| 03:46 | HTTP- und Browsertest | Status 200, Antwort bytegleich mit index.html. Titel Faxamt. |
| 03:54 | docker stop faxamt | Nach Ende kein Container dieses Namens. |
| 04:25 | docker compose config --quiet und docker compose up -d | Beide Dienste lokal abrufbar. Beleg über Port 8182 lesbar. |
| 04:45 | Dateien im Volume und in /tmp, down und erneutes up -d | Archiv-ID wechselte von 77336a225385 zu 3c2d9589ef24. Test auf fehlende temporäre Datei erfolgreich. HTTP-Inhalt der erhaltenen Datei war 17-B. |
| 05:20 | Klick in Chrome Headless | Text wechselte von „Digital einreichen“ zu „Bitte ausdrucken und per Fax einreichen.“ Keine Datenübermittlung. |

Zum Abschluss docker compose down. Das Testvolume sm-ep0001_ablage und das
Image sm-fax:1 bleiben lokal zum Wiederverwenden. Vor einer Aufnahme keine
persönlichen Konsolenpfade einblenden. Bei neuem Build die Ausgabe neu aufnehmen.

## Produktionsstatus · Phase A

Die wiederverwendeten Funktionen aus SM-01 und SM-02 wurden mit synthetischen
Daten geprüft. npm run check bestand inklusive Lint, Typprüfung, 16 Tests,
Validierung beider Episoden, Build und strengem EP-0000-Browsertest.
Das ist kein Rendernachweis für EP-0001.

Für ElevenLabs lag hier keine Projekt-.env und kein ELEVENLABS_API_KEY in
Prozess-, Benutzer- oder Maschinenumgebung vor. Keine API-Anfrage. Für die
Probe die lokale Konfiguration und Freigabe aus der Kreativauswahl abwarten.
Kein Audio, keine SRT, kein Film und keine Publikationsfreigabe in Phase A.

## Phase B · Versand

- Ein Take mit 45 Wörtern. Die Stimme ist im Mix verständlich, auch über dem
  Fax und der Sackkarre. Die letzte Wortmarke endet bei 00:19,226.
  Die Mundbewegung folgt den Wortspannen. Einzelne Laute haben keine eigene Mundform.
- 00:00–00:25 in Sekundenabständen und an 36 ausgewählten Bildern der MP4
  gesichtet. Haken und Porto sind schon vor 00:05 erkennbar. Beim Wechsel
  um 00:06 verdeckt die blaue Fläche den Schreibtisch. Um 00:15,278 deckt
  die Plakette die Containerwand ab. Die Überdeckungen sind beabsichtigt.
  Bei 00:23 ist der Antrag im Fach lesbar. Keine unbeabsichtigten Anschnitte
  oder sichtbaren Sprünge an den geprüften Stellen.
- ffprobe meldet 25,000 s für beide Spuren, H.264 in 1920 × 1080 bei 30 fps
  und AAC Stereo mit 48 kHz. FFmpeg dekodierte alle 750 Bilder fehlerfrei,
  750 unterschiedliche Bildprüfsummen. Ton bei −15,8 LUFS und −1,8 dBTP.
  Korrelation von dekodiertem Ton und WAV-Mischung ohne Zeitversatz 0,9996.
- Elf separate SRT-Einträge aus den Wortmarken. Text mit dem ersten Abschnitt
  des Skripts abgeglichen und SRT erneut mit FFmpeg eingelesen. Beim zweiten
  lokalen Zusammenbau waren MP3, Schnittdaten, WAV-Mischung und SRT bytegleich.
- `npm run check` mit 17 bestandenen Tests und `npm run smoke` erfolgreich.
  Biome und strenge Typprüfung der Szenenskripte bestanden. HyperFrames
  prüfte Versand separat im strengen Modus, elf Kontrastprüfungen bestanden,
  drei Hinweise zu Überdeckungen, keine Warnungen oder Fehler.
- Offen bleiben die kreative Sichtung der Vorschau und die Freigabe der
  gesamten Sprachaufnahme. Keine Veröffentlichung.

## Phase C · Erste Vollfassung mit Otto

**Docker einfach erklärt – damit deine App auch woanders läuft**

EP-0001 · 16.12.2026 · 05:51 · Fassung zur kreativen Sichtung

### Aufnahme und Schnitt

Die erste Vollfassung verwendet Otto – Casual and Normal, ElevenLabs-ID
`FTNCalFNG5bRnkkaP5Ug`. Eine deutsche Aufnahme mit Multilingual v2,
Stabilität 0,61, Ähnlichkeit 0,78, Stil 0, Tempo 0,98, Speaker Boost aktiv.
5.131 Zeichen einschließlich Absatzumbrüchen, 805 Wörter ohne Überschriften.
Erwartet wurden etwa 2.060 Credits auf Basis der Probe mit demselben Modell.
Der Timestamp-Endpunkt meldete 2.052 Credits. Die frühere Daniel-Probe
kostete separat 114 Credits. Es gab keine weitere Synthese.

Die Aufnahme endet nach 349,321 s. Bei 05:07,695 wurde die buchstabierte
zweite Aussprache von „up“ mit dem gesprochenen „up“ aus derselben Aufnahme
bei 04:40,328 ersetzt. Das folgende Wort beginnt unverändert. Der WAV-Export
enthält den korrigierten Sprecher ohne Effekte. Die letzten Schlusstöne
klingen bis zum Filmende aus. Die Rohantwort bleibt lokal außerhalb von Git.

### Kontrolle am fertigen Film

| Stelle | Prüfung und Ergebnis |
| --- | --- |
| 00:00–00:06 | Die erste Einstellung beginnt mit dem grünen Haken. Der Versandstempel erscheint zu „Per Post“. Sprache und Effekte getrennt hörbar. |
| 00:27–00:31 und 00:46–00:50 | Die ursprünglichen Texte unter dem Netz und unter dem Inventarzettel werden ausgeblendet. |
| 01:27–01:50 | Zwei Zimmer bleiben getrennt. Heizrohre verbinden beide mit dem gemeinsamen Kernel. Der Rahmen kennzeichnet die Linux-VM. |
| 02:45–03:44 | Alle fünf Dockerfile-Zeilen und die beiden Build-Auszüge mit den lokalen Originalen abgeglichen. Der letzte Punkt im Build-Befehl ist hervorgehoben. |
| 03:44–04:05 | Host 8181 und Container 8000 sind ablesbar. Das anfängliche Flackern der Browseraufnahme wurde durch dauerhaft geladene Bildebenen behoben. Der Antrag ist in allen 238 Bildern der ersten Browsersequenz vorhanden. |
| 04:16–04:31 | Der sichtbare Compose-Auszug zeigt beide Dienste. Für den Nachbau liegt die vollständige compose.yaml in der Demo. |
| 04:51–05:15 | Die Volume-Verbindung läuft hinter der Beschriftung. Die zweite Datei verschwindet, der Beleg bleibt. Die Korrektur des gesprochenen „up“ ist im MP4 abgehört. |
| 05:38–05:51 | Alle 139 Bilder des Browserzooms auf sichtbaren Antragstext geprüft. Die echte Antwort ist nach dem Klick frei lesbar. Der Stempel lässt die Überschrift frei. |

### Technische Ergebnisse

- H.264, 1920 × 1080, 30 fps, yuv420p. Bild und Ton beginnen bei null und
  dauern exakt 351 s. 13 eingebettete Kapitel entsprechen der YouTube-Liste.
- Vollständige Dekodierung durch FFmpeg. 10.530 unterschiedliche Bildprüfsummen,
  keine Zeitstempelfehler. 195 Einzelbilder an Übergängen und repräsentativen
  Stellen gesichtet. Beide Browsersequenzen zusätzlich in allen 377 Bildern
  auf vorhandenen Antragstext geprüft.
- AAC Stereo, 48 kHz, −15,8 LUFS integriert, −2,0 dBTP. Korrelation des
  dekodierten Tons mit der Mischung ohne Zeitversatz 0,99993. Hörproben
  aus Einstieg, Fachpassagen, Speicherprobe und Schluss.
- Separate SRT mit 134 Einträgen, maximal zwei Zeilen und 39 Zeichen je
  Zeile. Kürzeste Dauer 952 ms, Spitze rund 20 Zeichen/s. Alle Einträge
  ohne Überlappung. Wortlaut, Anfangszeiten und FFmpeg-Import geprüft.
- 16 rückwärts angesprungene Zeitpunkte ergaben bei der erneuten
  Bildaufnahme identische Pixel. Die Gesichtsmimik folgt Wortzeiten.
  Einzelne Phoneme wurden nicht animiert.
- Alle fünf HyperFrames-Prüfungen im strengen Modus erfolgreich.
  Die zusätzliche Heuristik meldet fünf stumme Bildteile und 499 kurze
  Textzeiten. Die Tonspur kommt erst im Master hinzu. Die dynamischen
  SVG-Texte werden pro Bild neu gezeichnet. Die Sichtprüfung erfolgte
  am dekodierten Film. Die anfänglichen Layoutwarnungen bei /akten und
  am Schlussstempel wurden durch Änderungen an den Linien behoben.
- `npm run check` mit 17 Tests und `npm run smoke` bestanden. Die
  Episodenskripte wurden zusätzlich mit Biome und TypeScript geprüft.

Keine Veröffentlichung oder Übertragung an GitHub. Die redaktionelle
Endabnahme und Publikationsentscheidung liegen beim Creative Director.

## Phase C · Neufassung mit Arne

EP-0001 · 16.12.2026 · Kreative Abnahme offen

### Entscheidung und Aufnahme

Im Vergleich mit Torben und Christoph hat der Creative Director Arne – Curious
German Explainer für diese Schnittfassung gewählt. Die drei Proben kosteten
zusammen 459 Credits. Für die Vollfassung wurden die Einstellungen der
Arne-Probe übernommen. Für neue Folgen gilt die [aktuelle Standardstimme](../../brand/identity.md).

Die 5.131 Zeichen der freigegebenen Sprechfassung entsprechen 805 Wörtern.
Die einmalige Vollaufnahme mit Zeitmarken kostete wie geschätzt 2.052 Credits.
Die Antwort stimmt Zeichen für Zeichen mit dem Text ohne Überschriften überein.
Die MP3 dauert 348,717 Sekunden. Rohantwort und Kostenbeleg liegen privat in
`exports/EP-0001/arne/`. Die frühere Otto-Fassung bleibt separat erhalten.

### Schnitt und Sichtung

| Zeit | Befund |
| --- | --- |
| 00:00–00:24 | „Per Post“ und der Übergang vom Rücklauf zur Webseite folgen den neuen Wortmarken. Der erste Schiebeeffekt nach dem Vorspann liegt unmittelbar auf Wort 55. |
| 01:39 und 01:49 | Die Layoutprüfung meldete eine Linie am Linux-Kernel. Die mittleren Heizungsrippen enden nun hinter den Schildrändern. Beschriftung in beiden Zoomstufen geprüft. |
| 02:43–03:55 | Dockerfile, Build-Befehl, Startbefehl und Hostport in den Bildteilen gesichtet. Hörproben zu FROM, WORKDIR, docker run sowie den Ports 8181 und 8000. |
| 04:14–05:12 | Der Compose-Auszug zeigt beide Dienste. Beim Neuerstellen bleibt der Beleg sichtbar. Bei 05:06,595 wurde das buchstabierte „U-P“ lokal durch Arnes „up“ ab 04:38,671 ersetzt. Ab 05:07,094 läuft die unveränderte Aufnahme weiter. |
| 05:37–05:51 | Die Antwort nach dem Klick und der Schlussstempel sind lesbar. Die korrigierte Compose-Stelle und der Schluss mit Ausklang wurden im MP4 abgehört. |

### Technische Prüfung der Arne-Fassung

- Vollständige Dekodierung mit FFmpeg. 10.530 fortlaufende Frames mit
  unterschiedlichen Prüfsummen bei 320 × 180 in Graustufen. H.264 in
  1920 × 1080 bei 30 fps. Alle 13 Kapitel entsprechen der YouTube-Liste.
  In beiden Browsersequenzen enthielt der Bereich der Antragsüberschrift
  in allen 262 bzw. 152 Bildern dunkle Schriftpixel.
- Bild und Ton beginnen bei null und dauern genau 351 Sekunden. AAC Stereo
  mit 48 kHz, −16,1 LUFS integriert und −1,9 dBTP. Korrelation des dekodierten
  Tons mit der Mischung ohne Zeitversatz 0,99994.
- Die separate SRT enthält 134 Einträge mit höchstens zwei Zeilen und
  39 Zeichen je Zeile. Die kürzeste Einblendung dauert 906 ms, die Spitze
  liegt bei 20,9 Zeichen/s. Wortlaut und Startzeiten stimmen mit der
  Aufnahme überein. Keine Überlappungen. FFmpeg hat die SRT eingelesen.
- 20 Zeitpunkte in den fünf Szenen lieferten beim Sprung in umgekehrter
  Reihenfolge pixelgleiche Bilder. Alle fünf strengen HyperFrames-Prüfungen
  bestanden. Die zusätzliche Heuristik meldete fünf stumme Bildteile und
  493 kurze Textzeiten. Die Mischung erfolgt nach dem Bildschnitt und
  die SVG-Texte werden bei jedem Bild neu aufgebaut. Stichproben der
  gerenderten Bildteile wurden gesichtet.
- `npm run check` mit 17 Tests und `npm run smoke` bestanden. Biome und
  strenge TypeScript-Prüfung auch für die drei betroffenen Episodenskripte
  bestanden.

Die persönliche Freigabe und die Entscheidung zur Veröffentlichung stehen aus.
