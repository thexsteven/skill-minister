# EP-0001 · Antrag 17-B

## 00:00–00:18 · Der Versand

„Bei mir läuft’s.“ Deshalb hat mir der Entwickler seinen Rechner geschickt.

Per Post.

Da drauf läuft der Antrag zur Abschaffung des Faxgeräts. Ich hätte den gern auf meinem eigenen Rechner. Und du wirst gleich verstehen, warum wir dafür Docker brauchen. Der Paketbote weiß es schon.

## 00:18–00:55 · Das fehlende Stück

Spulen wir kurz zurück. Montagmorgen. Ich beauftrage unseren Entwickler, eine Webseite zu bauen. Eine Überschrift, ein Knopf. Er fragt, ob wir dafür Kubernetes brauchen. Ich sage, wir probieren’s erst mal mit dem Knopf.

Mittags schickt er mir die Dateien. Ich soll den Webserver starten. Der liefert die Seite an meinen Browser. Dazu brauche ich Python. Auf seinem Rechner ist Python installiert. Auf meinem klebt ein Zettel. „Wird zum Jahr zweitausend ausgetauscht.“

Ich rufe ihn an. „Bei mir läuft’s.“ Am Dienstag kommt das Paket.

## 00:55–01:50 · Die WG

Jetzt könnte ich Python installieren. Bei dieser winzigen Seite ist das tatsächlich eine vernünftige Idee. Aber nächste Woche kommt die zweite Anwendung. Die braucht eine andere Python-Version und vier zusätzliche Bibliotheken. Und am Freitag soll das Ganze auf dreißig Rechnern laufen.

Mit Docker kann der Entwickler die Anwendung zusammen mit dem passenden Python und den nötigen Dateien verpacken. Daraus starten wir einen Container. Darin läuft unser Webserver als abgeschirmter Prozess.

Stell dir eine WG vor. Jede Anwendung hat ihr eigenes Zimmer mit ihren eigenen Sachen. Alle hängen aber an derselben Heizung. Bei unseren Linux-Containern ist das der Kernel, der Kern des Betriebssystems. Er verteilt zum Beispiel Rechenzeit. Unter Windows und macOS liefert Docker Desktop den in einer kleinen virtuellen Linux-Maschine mit.

## 01:50–02:25 · Ein Paket, zwei Zimmer

Was schicken wir dann von einem Rechner zum nächsten?

Ein Image. Das ist das fertige, schreibgeschützte Paket. Da stecken jetzt Python und unsere Webseite drin und die Info, wie der Server starten soll. Ich kann aus demselben Image zwei Container erstellen.

Pass auf. Ich lege in Zimmer eins eine Akte auf den Tisch. Liegt die jetzt auch in Zimmer zwei?

Nein. Jeder Container hat seine eigene beschreibbare Schicht. Das Image bleibt, wie es ist. Am nächsten kompatiblen Rechner können wir dasselbe Image wieder benutzen.

## 02:25–03:21 · Der Bauantrag

Wir bauen so ein Image jetzt selbst. Wenn du mitmachst, starte Docker Desktop mit Linux-Containern. Leg einen leeren Ordner an. Du brauchst erst mal zwei Dateien. Die erste heißt index Punkt HTML. Das ist unser Antrag mit dem Knopf. Den drücken wir ganz zum Schluss.

Die zweite heißt Dockerfile. Ohne Dateiendung. Das ist die Bauanleitung.

Mit FROM nehmen wir ein fertiges Image, in dem Python schon installiert ist. WORKDIR legt unser Arbeitsverzeichnis fest. Ich nenne es Amt. COPY kopiert die Webseite da rein. Mit RUN lassen wir beim Bauen einen Befehl ausführen. Ist die Datei leer, bricht unser Test den Bau ab. Bei Papierformularen prüfen wir das erst nach sechs Wochen.

CMD sagt, was später beim Start passieren soll. Python startet einen kleinen Webserver auf Port achttausend.

## 03:21–04:02 · Dein erster Container

Öffne im Ordner ein Terminal. Die erste Zeile baut das Image. Hinter dem Minus t steht unser Name mit der Versionsmarke eins. Der Punkt am Ende meint den aktuellen Ordner. Ja, der gehört dazu.

Die zweite Zeile, Docker run, erstellt und startet den Container. Minus d schickt ihn in den Hintergrund. Wir nennen ihn Faxamt.

Und diese Zahlen? Ganz links steht die Adresse deines eigenen Rechners. Dein Browser spricht dort Port acht eins acht eins an. Docker leitet die Anfrage an Port achttausend im Container weiter.

Ruf die eingeblendete Adresse im Browser auf. Da ist dein Antrag.

## 04:02–04:44 · Zwei Schalter

Lass den Finger vom Knopf. Wir brauchen noch ein Archiv.

Mit docker stop faxamt hältst du den Server an. Dank der Option R M verschwindet der Container danach von selbst. Unser Image haben wir noch.

Leg die Datei Compose Punkt YAML daneben. Hier stehen zwei Dienste drin. Der Antrag von eben und ein zweiter kleiner Server, der Belege anzeigt. Jeder bekommt außen seinen eigenen Port. Innen dürfen beide die achttausend benutzen.

Die KI hat noch Redis vorgeschlagen. Ich hab gefragt, wofür. Jetzt entschuldigt sie sich seit Dienstag.

Docker Compose up mit Minus d startet beide Dienste im Hintergrund.

## 04:44–05:22 · Die Aktenprobe

Erinnerst du dich an die Akte in Zimmer eins? Wenn wir den Container entfernen, ist seine Schreibschicht weg. Fürs Archiv haben wir deshalb ein Volume eingerichtet. Das ist ein eigener Speicher, hier im Ordner Akten eingebunden.

Dort speichere ich einen Testbeleg. Eine zweite Datei kommt in die Schreibschicht. Compose down entfernt beide Container. Mit up erzeuge ich sie neu. Die zweite Datei ist weg. Und im Archiv?

Siebzehn B. Immer noch da.

Löschst du allerdings den Beleg selbst, ist er auch im Volume weg. Für den Fall brauchst du ein separates Backup.

## 05:22–05:51 · Der letzte Klick

Das Dockerfile ist die Anleitung. Das Image ist das Paket. Daraus starten wir Container. Compose organisiert die Dienste. Das Volume behält die Akten.

Und jetzt, nach nur einem einzigen Arbeitstag, schaffe ich das Faxgerät ab.

Digital einreichen.

„Bitte ausdrucken und per Fax einreichen.“

Sie können den Rechner wieder mitnehmen. Den Karton brauch ich noch.

Antrag auf Weiterbildung genehmigt.
