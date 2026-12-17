# Fakten und Grenzen der Darstellung

Abruf am 17.12.2026. Für die Vollfassung wurden die folgenden Annahmen verwendet.
87 °C, Uhrzeiten, Topic und Firmennetz sind fiktive Beispieldaten.

## Pilot

- [Eclipse Mosquitto · mqtt(7)](https://mosquitto.org/man/mqtt-7.html), Abschnitte zu Publish/Subscribe, Topics und Quality of Service.
  Ein Publisher sendet an den Broker. Zwei verschiedene, verbundene Clients
  haben vor dem Versand jeweils das gewöhnliche Abo `werk/ofen`. In der
  gezeigten erfolgreichen Übertragung empfängt jeder die Nachricht. Die
  aufleuchtenden Anzeigen machen bestehende Abos sichtbar. Keine allgemeine
  Zustellgarantie, keine geteilte Subscription, kein nachträgliches Abo.
  Der Förderweg illustriert den Transport. MQTT bezeichnet das Protokoll,
  Mosquitto den Broker. Der Stempel ist ein Topic, keine Empfängeradresse.
- [RFC 8259 · JSON](https://www.rfc-editor.org/rfc/rfc8259.html), Abschnitte 4 und 6. Das Gerät wählt JSON für die Nutzdaten.
  Die Nutzdaten `{"temp_C":87}` bestehen aus einem Objekt mit Zahlenwert.
  Das Topic bleibt getrennt. Das Feld benennt die Einheit per Konvention.
  Den Beispieltext lokal mit Node 24 per `JSON.parse` gelesen und
  `temp_C` mit Ergebnis 87 geprüft. Kein realer Sensor- oder Brokertest.

## Verarbeitung und Abfrage

- [Node-RED · Working with messages](https://nodered.org/docs/user-guide/messages), „Working with messages“ und JSON. Der MQTT-Eingang liefert hier Text. Der JSON-Knoten erzeugt daraus ein Objekt.
  Dann ist der Wert über `msg.payload.temp_C` zugänglich. Die Darstellung
  setzt diese Konfiguration voraus. Fehlende und ungültige Werte vor dem
  Schreiben behandeln.
- [InfluxDB OSS v2 · Line protocol](https://docs.influxdata.com/influxdb/v2/reference/syntax/line-protocol/), Syntax für Measurement, Field Set und Timestamp. Für das
  Beispiel gilt InfluxDB OSS 2.x. Beim Schreiben einen Zeitstempel mit
  passender Präzision zuordnen. Das Pilotpaket enthält keine Gerätezeit.
  Die Schubladen zeigen die zeitliche Ordnung, kein physisches Speicherlayout.
- [Grafana · InfluxDB data source](https://grafana.com/docs/grafana/latest/datasources/influxdb/) und [Grafana · Time series](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/time-series/), Datenquelle und Darstellung.
  Grafana fragt die konfigurierte Datenquelle ab. Vier Minutenwerte
  ergeben vier Punkte, die Verbindungslinie dient der Orientierung.
  Die Sicht aus dem Büro ist die Antwort auf die Einstiegsfrage.
- [Docker Engine](https://docs.docker.com/engine/), Engine und Container, sowie [Traefik · Docker routing](https://doc.traefik.io/traefik/reference/routing-configuration/other-providers/docker/), Router und Services.
  Alle fünf Dienste laufen in Containern auf derselben Linux-VM.
  Das Gerät beim Ofen und der Browser sind extern.

## Betrieb und Grenzen

- [Volumes](https://docs.docker.com/engine/storage/volumes/). Das Beispiel
  verwendet ein benanntes Volume am Datenpfad der Datenbank. Das Volume
  bleibt erhalten und wird wieder eingebunden. Löschen des Volumes, Migration
  zwischen inkompatiblen Versionen und Wiederherstellung sind eigene Fälle.
- [Docker Compose](https://docs.docker.com/compose/). Die Datei beschreibt
  Dienste, Netzwerke und Volumes. `docker compose up` startet das Projekt.
  Die fünf Lichter zeigen Starts, keine Prüfung der Dienstbereitschaft.
- [Container und VM](https://docs.docker.com/learn/content/what-is-a-container/).
  Die VM hat ein Gastbetriebssystem. Die fünf Linux-Container nutzen den
  Kernel dieses Gastes. Eine VM ist hier eine Entscheidung für das Beispiel.
- [HTTP-Router in Traefik](https://doc.traefik.io/traefik/reference/routing-configuration/http/routing/router/).
  Der fiktive Name `ofen.test` ist intern auflösbar. TLS mit einem passenden
  Zertifikat und eine Host-Regel zum Grafana-Service sind vorausgesetzt.
  Traefik terminiert TLS. Nur der Browserzugriff geht diesen Weg.
  Grafana fragt InfluxDB selbst ab.

Mit Node 24 lokal geprüft, dass die JSON-Zahl den Test auf eine endliche Zahl
besteht und der Beispieltext durchfällt. Die Differenzen der vier Werte sind
+4, −1 und +3 °C. Von 09:00 bis 09:03 liegen drei Minuten und insgesamt
+6 °C dazwischen. Über den Verlauf innerhalb einer Minute gibt es keine
Messungen. Die Folge verwendet ein Modell ohne Zugriff auf reale Anlagen.
Kein Integrationstest eines installierten Stacks.
