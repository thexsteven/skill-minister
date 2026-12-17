# Vom Ofen zum Dashboard

Finaler Schnitt mit 7.500 Bildern bei 30 fps. Alle Zeiten sind absolute
Sekunden. [Sprechfassung](drehbuch.md) und [Bildprüfung](review.md).
Die visuelle Richtung folgt der [Creative Bible](../../brand/creative-bible.md).

## Pilot · eine Fahrt durch zwei Hallen

Der [gesprochene Text](script.md) gibt das Tempo vor. Angaben in Sekunden
bei 30 Bildern pro Sekunde, einschließlich 0,2 Sekunden Vorlauf.

| Zeit | Sprecherimpuls | Bild und Bewegung |
| --- | --- | --- |
| 0–4,4 | Wie heiß ist es am Ofen? | Durch die Maschinen der Fabrik gehen. Die Fahrt öffnet den Blick auf einen rot glühenden Ofen. |
| 4,4–7,0 | Keine E-Mails | Die Maschine bleibt ungerührt. Der Minister bremst neben dem Messfühler. |
| 7,0–10,5 | Sensor, 87 Grad Celsius | Er zeigt zum Ofen. Die Leitung wird warm, der Messwert erscheint. |
| 10,5–14,9 | Eine kleine JSON-Nachricht | Näher an die Anzeige. Aus der 87 wird der Wert im Feld `temp_C`. Das Paket setzt auf dem Band auf. Der Minister geht wieder los. |
| 14,9–22,9 | Das sogenannte Topic | Separater Stempel `werk/ofen`. Unangekündigt fällt er beim Gehen. Das Band transportiert das Paket weiter. |
| 22,9–29,3 | MQTT und Mosquitto | Die Kamera eilt zum rot-weißen Tor voraus. Das Paket gleitet in den Verteiler. |
| 29,3–35,3 | Zwei Abonnenten | Der Minister hält an. Hallenanzeige und Node-RED zeigen nacheinander dasselbe abonnierte Topic. |
| 35,3–41,5 | Eine Messung, zwei Lieferungen | Über zwei Wege erreicht je eine Kopie ihr Ziel. Eine Anzeige zeigt die Temperatur, die andere den Wert aus dem JSON-Feld. |

Sturz im [Szenenbau](prepare.ts) bei Bild 529, Kontakt bei 540, Aufstehen
ab 552, Fortsetzung bei 583. Körperzeit für 54 Bilder angehalten. Die
[Regie](scenes/pilot/pilot.js) bewegt Paket und Kamera in absoluter Zeit.

## Weiterfahrt zum Büro

| Zeit | Sprecherimpuls | Bild und Bewegung |
| --- | --- | --- |
| 41,5–59,9 | Node-RED | Die zweite Kopie verlässt die Post. Drei Knoten rasten über dem Band ein. Die Anzeige wechselt vom JSON-Text zum Feldzugriff, die Münze behält die 87. |
| 59,9–75,6 | „Ziemlich warm“ | Ein Zettel schwebt zur Prüfwaage. Nah an den Minister zur trockenen Wertung. Aufprall bei 69,4. Der Text kippt ins rote Fach, die Zahl geht weiter. |
| 75,6–90,4 | Ankunft | Eine Uhr am Wareneingang rückt auf 09:03 vor. Der Zeitstempel heftet sich an den Wert. Ein Nachzügler verdeutlicht die mögliche Verzögerung. |
| 90,4–114,4 | InfluxDB | Vor den Schubladen von Ofen 01. Die 87 landet unten. Im Minutentakt der Daten von 09:00 bis 09:03 lesen wir 81, 85, 84 und 87 °C. Vor dem Ortswechsel bleibt die Frage nach dem stetigen Anstieg offen. |
| 114,4–141,5 | Grafana | Die Punkte lösen sich aus dem Archiv. Kamera zur Anzeige. Im Detail den Knick von 85 auf 84 °C verfolgen, dann die Bilanz von +6 °C zeigen. Die gepunktete Alternative stellt den unbekannten Zwischenverlauf infrage. |
| 141,5–165,6 | Docker | Aufziehen zur Serverhalle. Die Ofenminiatur weicht den Dienstcontainern. Aufprall bei 157,6. Der Kran tauscht InfluxDB aus. Die 87 bleibt auf dem angeschlossenen Volume. |
| 165,6–183,2 | Docker Compose | Der Plan rollt aus. Dienste, Netzwerke und Volumes werden abgehakt. Auf den Befehl springen fünf Lampen an. Der Minister geht schon weiter, als der Stempel landet. |
| 183,2–198,8 | Linux | Blick ins Gehäuse der VM. Die Leitungen der fünf Container treffen auf denselben Linux-Kern. Die Kamera folgt dem Minister ins Büro. |
| 198,8–224,4 | Traefik | Vom Browser über das Schloss zur Ampel. Die Host-Regel wählt Grafana. Aufprall bei 213,3. Das gezeichnete Ergebnis reist durch den Proxy zurück. |
| 224,4–250,0 | Gesamtanlage | Die Kamera öffnet auf Sensor, fünf Dienste und Büro. Der Messweg leuchtet gelb auf, der Abruf führt zurück. Schlussnahe auf 09:03 und 87 °C. Der durchgestrichene Umschlag löst den Eingangswitz ein. |

Die vier Kontakte liegen auf den Bildern 540, 2082, 4728 und 6399.
Nur der erste Kontakt stammt aus dem Pilot. Die anderen drei werden in
[full.ts](full.ts) an die Worte „Temperaturfeld“, „Speicherbereich“ und
„Hostnamen“ gebunden. Die Tonspur läuft auf der absoluten Bildzeit.
Die [Layoutstudie](scenes/study.js) bleibt als historische Vorarbeit erhalten.
