# Der Versuch zum Mitmachen

Im Ordner [demo](demo/) liegen alle drei Dateien zum Abtippen. Zuerst reichen
[Dockerfile](demo/Dockerfile) und [index.html](demo/index.html). Docker Desktop
mit Linux-Containern oder eine aktuelle Docker Engine mit Compose verwenden.
Der erste Build lädt das offizielle Python-Image. Für den lokalen Versuch
müssen die Ports 8181 und 8182 sowie die Namen `faxamt`, `sm-fax:1` und
`sm-ep0001` frei sein. Die Seite verschickt nichts. Alle Texte bleiben lokal.

## 03:21 · Bauen und starten

Terminal im Ordner mit dem Dockerfile öffnen. Die zweite Zeile ist ein einziger Befehl.

```sh
docker build -t sm-fax:1 .
docker run -d --rm --name faxamt -p 127.0.0.1:8181:8000 sm-fax:1
```

[Antrag öffnen](http://127.0.0.1:8181/). Die lokale Bindung ist bewusst gewählt.
Wer hier aufhört, beendet die Demo mit dem folgenden Befehl. Auch vor dem
nächsten Schritt den Port so freigeben.

```sh
docker stop faxamt
```

## 04:16 · Zweiten Dienst starten

[compose.yaml](demo/compose.yaml) im selben Ordner ablegen. Das eben gebaute
Image bleibt lokal verfügbar. Das Archiv ist ein separater Dateiserver. Der
Knopf im Browser ändert nur seinen Text. Er legt keine Akte an.

```sh
docker compose up -d
```

## 04:44 · Speicher testen

Die erste Zeile schreibt in das benannte Volume, die zweite in die flüchtige
Schreibschicht. Nur in diesem Testprojekt mit den eigenen Beispieldateien
ausführen. Die Umleitung geschieht im Container.

```sh
docker compose exec -T archiv sh -c 'echo 17-B > /akten/beleg.txt'
docker compose exec -T archiv sh -c 'echo fluechtig > /tmp/ohne-volume'
docker compose down
docker compose up -d
docker compose exec -T archiv test ! -f /tmp/ohne-volume
```

[Beleg lesen](http://127.0.0.1:8182/beleg.txt). Die letzte Prüfung bleibt bei Erfolg
still und liefert den Exitcode 0. Bei einem zweiten Durchlauf wird die Testdatei
überschrieben. Keine echten Unterlagen im Testserver ablegen.

## 05:22 · Auflösen und aufräumen

Zurück zum [Antrag](http://127.0.0.1:8181/) und auf „Digital einreichen“ klicken.
Danach beide Dienste beenden. Das benannte Volume und das lokale Image bleiben.

```sh
docker compose down
```
