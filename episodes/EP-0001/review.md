# EP-0001 · Prüfbericht Phase A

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

## Produktionsstatus

Die wiederverwendeten Funktionen aus SM-01 und SM-02 wurden mit synthetischen
Daten geprüft. npm run check bestand inklusive Lint, Typprüfung, 16 Tests,
Validierung beider Episoden, Build und strengem EP-0000-Browsertest.
Das ist kein Rendernachweis für EP-0001.

Für ElevenLabs lag hier keine Projekt-.env und kein ELEVENLABS_API_KEY in
Prozess-, Benutzer- oder Maschinenumgebung vor. Keine API-Anfrage. Für die
Probe die lokale Konfiguration und Freigabe aus der Kreativauswahl abwarten.
Kein Audio, keine SRT, kein Film und keine Publikationsfreigabe in Phase A.
