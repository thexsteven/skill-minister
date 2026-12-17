# Vom Ofen zum Dashboard

Arbeitsplanung für einen deutschen Erklärfilm in 16:9. Zielplattform YouTube
als Planungsannahme. Nur der Pilot ist vertont und gerendert. Die visuelle
Richtung folgt der [Creative Bible](../../brand/creative-bible.md).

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

## Anschluss für die vollständige Folge

Die [Layoutstudie](scenes/study.js) erprobt die nächsten Räume auf derselben
Bodenhöhe. Ihre lokalen Frames dienen der Bildprüfung. Die Länge der weiteren
Erklärung und damit der endgültige Sturzplan bleiben offen.

| Ort | Lernfrage | Übergang und Inszenierung |
| --- | --- | --- |
| 1 · Sensorfabrik | Wie wird Hitze zur Zahl? | Messfühler, Einheit am Gerät, Zahlenwert im Paket. |
| 2 · MQTT-Post mit Mosquitto | Wohin geht die Nachricht? | Das Topic hängt außen. Die Anzeige behält ihre Kopie. Nur die untere Route führt uns weiter. |
| 3 · Node-RED | Wie gelangt die Zahl aus der Nachricht in die Verarbeitung? | Die Rollen des Bands werden zu verbundenen Knoten. MQTT-Eingang als Text, JSON-Knoten, Zugriff auf `msg.payload.temp_C`, Zahl prüfen und mit Zeit zum Schreiben übergeben. |
| 4 · InfluxDB | Warum brauchen wir eine Zeit? | Im Archiv erscheint pro Minute eine Schublade. Drei ältere Beispiele mit 81, 85 und 84 °C gehen dem aktuellen Wert 87 °C voraus. Die Zahlen rücken an ihre Positionen auf der Zeitachse. |
| 5 · Grafana | Woher kennt das Büro den Verlauf? | Die Kamera folgt der Abfrage zum Archiv und den zurückgegebenen Punkten zum Monitor. Uhrzeiten laufen nach rechts, Temperatur nach oben. Die Linie verbindet vier beobachtete Werte. |
| 6 · Serverwelt | Wo laufen die Dienste? | Rückfahrt über die bekannten Räume. Gehäuse der Container auf einem Linux-Host mit Docker werden sichtbar. Der Browser erreicht Grafana über Traefik. Das Sensorkabel bleibt außerhalb des Servers. |

Für die Langfassung zunächst vier Stürze vorsehen. Nach Festlegung der Dauer
`planFalls(frames, 2, 4)` als Vorschlag prüfen und den Pilotkontakt beibehalten.
Geeignete Momente sind eine ruhige Passage beim Lesen des Feldnamens, der Gang
entlang der Regale und ein sicher gesetzter Hinweis auf den Webzugriff.
Abstände, freie Bodenfläche und Sicht auf neue Informationen einzeln prüfen.
Keine weiteren Stürze oder Sprachaufnahmen in der Layoutstudie.
