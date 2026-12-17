# Fakten und Grenzen der Darstellung

Abruf am 17.12.2026. Pilot und weiterführende Entwürfe sind getrennt zu prüfen.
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

## Anschlussplanung

- [Node-RED · Working with messages](https://nodered.org/docs/user-guide/messages), „Working with messages“ und JSON. Für diesen Flow soll der
  MQTT-Eingang Text liefern und der JSON-Knoten daraus ein Objekt erzeugen.
  Dann ist der Wert über `msg.payload.temp_C` zugänglich. Die Darstellung
  setzt diese Konfiguration voraus. Fehlende und ungültige Werte vor dem
  Schreiben behandeln.
- [InfluxDB OSS v2 · Line protocol](https://docs.influxdata.com/influxdb/v2/reference/syntax/line-protocol/), Syntax für Measurement, Field Set und Timestamp. Für die
  Planung gilt InfluxDB OSS 2.x. Beim Schreiben einen Zeitstempel mit
  passender Präzision zuordnen. Das Pilotpaket enthält keine Gerätezeit.
  Die Schubladen zeigen die zeitliche Ordnung, kein physisches Speicherlayout.
- [Grafana · InfluxDB data source](https://grafana.com/docs/grafana/latest/datasources/influxdb/) und [Grafana · Time series](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/time-series/), Datenquelle und Darstellung.
  Grafana fragt die konfigurierte Datenquelle ab. Vier Minutenwerte
  ergeben vier Punkte, die Verbindungslinie dient der Orientierung.
  Die Sicht aus dem Büro ist die Antwort auf die Einstiegsfrage.
- [Docker Engine](https://docs.docker.com/engine/), Engine und Container, sowie [Traefik · Docker routing](https://doc.traefik.io/traefik/reference/routing-configuration/other-providers/docker/), Router und Services.
  Geplanter Aufbau auf einem Linux-Host mit containerisierten Diensten.
  Traefik leitet den Webzugriff zu Grafana. Die konkrete TLS-Konfiguration,
  Images, Zugriffsrechte, Versionen und das Zusammenspiel der Dienste
  vor dem Dreh in einer separaten lokalen Demo prüfen. Die Bildstudie
  belegt keine funktionierende Installation.
