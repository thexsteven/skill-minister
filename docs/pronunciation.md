# Pronunciation Library

[Wörterbuch](../brand/pronunciation.json) · [Playground](../tests/minister/pronunciation.html) ·
[Produktion](../scripts/voice.ts) · [Schnitt](../scripts/segments.ts)

## Eine Aussprache freigeben

1. `npm run minister` starten. Im Character Playground die **Pronunciation Library**
   öffnen. Einen Fachbegriff auswählen oder mit **+ Neu** anlegen.
2. Die Schreibweise aus dem Drehbuch, die gewünschte Aussprache, die Sprache
   des Begriffs und optional IPA eintragen. Im deutschen Beispiel den Begriff
   exakt schreiben. Die Erzählsprache des Ministers bleibt Deutsch.
3. Mit **+ Variante** einen TTS-Alias ergänzen und speichern. Der bisherige
   Favorit bleibt bei einer zusätzlichen Variante erhalten. Änderungen an
   der Schreibweise, Zielsprache, IPA oder Aussprache erfordern neue Freigaben.
   Das Bearbeiten eines freigegebenen Alias setzt ihn auf Entwurf zurück.
4. **Begriff** und **Beispielsatz** spielen getrennte Proben ab. Ein Klick
   beauftragt bei fehlender Aufnahme eine kostenpflichtige Synthese des
   gewählten Texts bei ElevenLabs. Keine vertraulichen Texte eingeben.
   Derselbe Text mit derselben wirksamen Aussprache und Stimme wird lokal
   wiederverwendet. Der Browser erhält keinen API-Schlüssel.
5. Die passend klingende Variante im Satz anhören und **Variante freigeben**.
   Nur eine Variante pro Begriff kann freigegeben sein. Die Bedienoberfläche
   schreibt unmittelbar in die lokale JSON-Datei. Diff prüfen und die Datei
   gezielt mit Git versionieren. Die Freigabe startet keinen Render.

| Feld oder Status | Bedeutung |
| --- | --- |
| `term`, `pronunciation`, `language`, `ipa`, `example` | Originalform, Sprechziel, Sprachcode, optionale Lautschrift und optionaler Beispielsatz |
| `variants[].alias` | Text ausschließlich für die Synthese |
| `draft` | Entwurf ohne Probe in dieser Fassung |
| `tested` | Aufnahme erzeugt, noch ohne Produktionsfreigabe |
| `revise` | Bei der Hörprüfung auffällig, weitere Prüfung nötig |
| `approved` | Vom Creative Director bevorzugte Variante für neue Aufnahmen |

Die initialen 24 Begriffe wurden in einer Einzelprobe und sieben kurzen
Sammelproben gehört. Unter anderem klangen die ersten Varianten von API,
Node-RED und Pipeline unpassend. Die besseren Fassungen stehen jeweils zuerst.
Nur MQTT ist zum Zeitpunkt der Einrichtung freigegeben. Bei den übrigen
Begriffen liest die Produktion bis zur Freigabe die Originalform.

## ElevenLabs und lokaler Alias

Stand 17.12.2026. Die [ElevenLabs-Anleitung](https://elevenlabs.io/docs/eleven-api/guides/how-to/text-to-speech/pronunciation-dictionaries)
führt `eleven_v3` als Modell mit Phonemunterstützung auf. Eine konkrete
Aussprache im deutschen Satz muss pro Stimme gehört werden. IPA ist hier eine
optionale Referenz. Für die Produktion hat der hörgeprüfte Alias Vorrang.
Damit lassen sich Buchstaben oder Begriffe mit unzuverlässiger Phonemwiedergabe
auch unabhängig vom IPA-Verhalten der Stimme korrigieren.

Nach ausdrücklicher Freigabe für die Übertragung:

```sh
node scripts/pronunciation.ts
```

Der Befehl erzeugt über [add-from-rules](https://elevenlabs.io/docs/api-reference/pronunciation-dictionaries/create-from-rules)
eine benannte Fassung der freigegebenen Alias-Regeln. Bei identischem Stand
entfällt der Upload. `--trial` schließt zur Prüfung auch die erste nicht
beanstandete Variante von Begriffen ohne Freigabe ein. Dies ändert keine
lokale Freigabe. Frühere Remote-Fassungen werden nicht gelöscht.

Die ID, Version und der Regelhash stehen lokal in
`exports/pronunciation/dictionary.json`. Nur bei genau passendem Regelsatz
erhält [with-timestamps](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps)
die ID und Version als `pronunciation_dictionary_locators`. Die lokale
Datei bleibt maßgeblich. Bei fehlender oder veralteter Zuordnung werden
Aliase vor dem Versand einmal lokal eingesetzt. Lehnt der Dienst den
Dictionary-Aufruf mit `401 missing_permissions` ab, wird ohne Locator mit
lokalem Alias angefragt. Andere Fehler brechen ab.

Der Live-Abruf von Captain Comedy und die Synthesen mit `eleven_v3` und
`de` gelangen. Das Projektkonto verweigerte dem verwendeten Schlüssel
das Auflisten und Erstellen von Wörterbüchern mit `401 missing_permissions`.
Der echte Locator-Test bleibt offen. Den Schlüssel im ElevenLabs-Konto
für Pronunciation Dictionaries mit Schreibzugriff ausstatten und den
Abgleich wiederholen. Einen Ersatzschlüssel nur lokal in `.env` hinterlegen.

## Satzweise aktualisieren

Neue Aufnahmen verwenden `synthesize(text)`. Der Text bleibt in der
Originalschreibweise. Wortgrenzen, Großschreibung, längere Begriffe vor
kürzeren und ausgesparte Audio-Tags verhindern unbeabsichtigte Ersetzungen.
Stimme, Modell, Sprache, Stabilität, Originaltext und die tatsächlich
gesprochene Fassung bilden den Audio-Cache-Schlüssel. Unbeteiligte Einträge
oder eine reine Änderung des Beispielsatzes entwerten andere Aufnahmen nicht.

Für eine bestehende Gesamtaufnahme wie EP-0002 liest `changes` die alten
und neuen Sätze. Nur veränderte Satzschlüssel benötigen eine Aufnahme.
Nach Freigabe `node episodes/EP-0002/record.ts` ausführen. Eine passende
Probe wird übernommen. Wenn die Basisaufnahme fehlt, erzeugt der Befehl
eine neue Gesamtaufnahme. Die lokalen Originale und den Satzcache sichern.

`npm run pilot:prepare` arbeitet ohne TTS-Aufruf. Fehlende Aufnahmen, neue
Satzanzahl und zu lange Ersatzsätze brechen die Vorbereitung ab. In diesen
Fällen erst Schnitt und Sprechtempo abstimmen. Ein kürzerer Satz sitzt mittig
im alten Zeitfenster. PCM außerhalb bleibt erhalten. Der Untertitel verwendet
die Zeitgrenzen des gesprochenen Alias für das ursprüngliche Wort. Der Mund
folgt den gesprochenen Zeichen und dem Pegel bei 30 fps. Die Motion Graphics
lesen keine TTS-Aliase.

`npm run pilot:test` prüft die Szene. Erst nach Freigabe der Hörprobe
`npm run pilot:render` ausführen und die [Sichtung](../episodes/EP-0002/review.md)
ergänzen. Der Pilot besteht aus einer einzigen durchgehenden Szene.
