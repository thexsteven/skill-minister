# Vom Ofen zum Dashboard

Sprechfassung · 4 min 10 s · Captain Comedy · Deutsch · Eleven v3 · Variante 2

Die Angaben in eckigen Klammern steuern den Vortrag. Während der vier Stürze
bleibt der Minister mitten in seiner Erklärung. Nur der Körper hält kurz inne.
[Regie und Kamerafahrten](storyboard.md) · [Aussprache](../../docs/pronunciation.md)

## 00:00,0 · Wie kommt die Temperatur ins Büro?

Woher weiß das Dashboard im Büro, wie heiß es hier am Ofen ist? [sarcastic] Der Ofen schreibt jedenfalls keine E-Mails. Hier misst ein Sensor siebenundachtzig Grad Celsius. Unser Gerät verpackt die Zahl in einer kleinen JSON-Nachricht. Auf das Paket kommt das Thema, das sogenannte Topic. Bei uns heißt es Werk, Schrägstrich, Ofen.

## 00:23,4 · Die Poststelle

Über MQTT geht die Nachricht an Mosquitto. Das ist unser Verteiler. Die Anzeige in der Halle und die Datenverarbeitung haben beide dieses Topic abonniert. Also bekommt jede von ihnen eine Kopie. Eine Messung, zwei Lieferungen.

## 00:41,5 · Node-RED öffnet das Paket

Wir folgen der zweiten Kopie zu Node-RED. Hier ist das Förderband ein Programm. Jeder Kasten übernimmt einen Arbeitsschritt. Unser Eingang liefert den Inhalt als Text. Der JSON-Knoten macht daraus ein Objekt. Jetzt können wir die Temperatur als Zahl herauslesen.

## 00:59,9 · Ist das wirklich eine Zahl?

Was, wenn der Sensor morgen „ziemlich warm“ meldet? [sarcastic] Poetisch wertvoll. Zum Rechnen eine Katastrophe. Deshalb prüfen wir, ob im Temperaturfeld eine Zahl steht. Den Text sortieren wir aus. Unsere siebenundachtzig darf weiter.

## 01:15,6 · Die Uhr macht den Unterschied

Und wann war es so heiß? Unser Gerät liefert keine Uhrzeit mit. Deshalb vermerken wir beim Verarbeiten, wann die Nachricht ankam. Heute um neun Uhr drei. Kam die Nachricht verspätet, kann die Messung selbst also älter sein.

## 01:30,4 · Vier Messungen im Archiv

In der Zeitreihendatenbank InfluxDB speichern wir den Wert mit seiner Zeit und der Kennung des Ofens. Schauen wir mal ins Archiv. Um neun Uhr waren es einundachtzig Grad. Dann fünfundachtzig, dann vierundachtzig. Und jetzt siebenundachtzig. Wird der Ofen also seit neun Uhr ununterbrochen heißer?

## 01:54,4 · Was die Kurve wirklich zeigt

Grafana fragt für genau diesen Ofen die vier Werte aus der Datenbank ab. Die Uhrzeit läuft nach rechts. Je heißer, desto höher der Punkt. Und da ist der kleine Knick! Von fünfundachtzig auf vierundachtzig. Insgesamt sechs Grad mehr, aber zwischendurch ging es bergab. Was zwischen zwei Messungen passiert ist, weiß auch die schönste Linie nicht.

## 02:21,5 · Docker und das Archiv

Wo steht jetzt diese ganze Fabrik? [sighs] Der Ofen bleibt natürlich in der Halle. Unsere Programme laufen auf einem Server. Docker startet sie in getrennten Containern. Und das Archiv? Die Daten von InfluxDB liegen in einem eigenen Speicherbereich, einem Volume. Ersetzen wir den Container und hängen dasselbe Volume wieder ein, sind die Messwerte noch da.

## 02:45,6 · Ein Bauplan für fünf Dienste

Damit ich nicht jeden Dienst einzeln anwerfen muss, gibt es Docker Compose. In einer Datei beschreibe ich die Dienste, ihre Netzwerke und den Speicher. Mit einem Befehl startet Compose das ganze Ensemble. [sarcastic] Sogar in meiner Abwesenheit.

## 03:03,2 · Linux unter der Haube

Bei uns läuft Docker auf einer virtuellen Maschine mit Linux. Die hat ihr eigenes Betriebssystem. Die Container darin teilen sich ein und denselben Linux-Kern. Wir brauchen also für fünf Dienste keine fünf virtuellen Maschinen.

## 03:18,8 · Die Tür zum Dashboard

Jetzt fehlt noch der Weg ins Büro. Ich öffne im Browser die Adresse unseres Dashboards. Die verschlüsselte Verbindung endet hier bei Traefik. Als Reverse Proxy nimmt er die Anfrage entgegen, erkennt am Hostnamen, dass sie zu Grafana gehört, und leitet sie weiter. Die Antwort kommt auf demselben Weg zurück. Der Browser braucht dafür keinen direkten Zugang zur Datenbank.

## 03:44,4 · Der ganze Weg der 87

Einmal im Zusammenhang. Der Sensor misst. Mosquitto verteilt. Node-RED prüft. InfluxDB speichert. Grafana fragt ab und zeichnet die Kurve. Und über Traefik landet sie bei uns im Büro. Da ist sie wieder. Unsere Siebenundachtzig. [dryly] Und der Ofen hat bis heute keine einzige E-Mail geschrieben.
