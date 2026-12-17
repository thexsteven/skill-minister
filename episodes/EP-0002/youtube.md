# Wie kommen 87 °C vom Sensor ins Dashboard? MQTT bis Grafana erklärt

## Beschreibung

Der Ofen schreibt keine E-Mails. Woher weiß das Büro trotzdem, dass er gerade 87 °C heiß ist?

Wir folgen einer einzigen Messung. Mosquitto verteilt die Nachricht, Node-RED prüft den Wert und InfluxDB merkt sich die Zeit. In Grafana entdecken wir einen kleinen Knick, der die Antwort auf eine ziemlich einfache Frage ändert. Wurde der Ofen die ganze Zeit heißer?

Danach schauen wir unter die Haube. Was bleibt übrig, wenn man den Datenbank-Container austauscht? Warum reicht eine Linux-VM für fünf Dienste? Und wie kommt der Browser über Traefik ans Dashboard?

Die Fabrik ist erfunden. Alle Messwerte sind synthetisch. Die Folge erklärt die Architektur an einem Beispiel. Sie enthält keine Installationsanleitung. Sprecherstimme mit ElevenLabs erzeugt.

## Kapitel

00:00 Wieso kennt das Büro die Temperatur?
00:10 Aus 87 °C wird eine JSON-Nachricht
00:23 MQTT und Mosquitto verteilen zwei Kopien
00:41 Node-RED öffnet das Paket
00:59 Darf „ziemlich warm“ in die Datenbank?
01:15 Ankunftszeit und Messzeit
01:30 Vier Werte in InfluxDB
01:54 Der Knick in Grafana
02:21 Docker und das Volume
02:45 Docker Compose startet fünf Dienste
03:03 Eine Linux-VM für alle
03:18 Traefik empfängt den Browser
03:44 Die ganze Architektur auf einen Blick

## Schnittnotizen für die Redaktion

| Clip | Ausschnitt | Frage |
| --- | --- | --- |
| short-mqtt.mp4 | 00:00,0–00:41,5 | Wie entstehen aus einer Messung zwei Lieferungen? |
| short-grafana.mp4 | 01:54,4–02:21,5 | Was verrät der Knick und was bleibt unbekannt? |
| short-docker.mp4 | 02:21,5–02:45,6 | Bleiben die Daten, wenn der Container geht? |

Vorschaubild 1 verbindet die Ausgangsfrage mit Grafana. Motiv 2 hebt das Paket
und MQTT hervor. Motiv 3 nutzt den Knick als Rätsel. Vorgeschlagen ist Motiv 1.
Die Schnittnotizen gehören nicht in die Beschreibung.
