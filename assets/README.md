# Quellmedien und Rechte

Hier liegen künftig mehrfach genutzte Originale wie Charakter-SVGs, Fonts und
Audio. Medien für nur eine Folge liegen bei der Szene. Exportierte MP4-Dateien
gehören nach `exports/`.

Vor Aufnahme externer Medien im folgenden Verzeichnis eine Zeile mit
Ursprungslink, Rechteinhaber, Lizenz samt Beleg und Datum ergänzen. Kommerzielle
Nutzung, Bearbeitung, Kanäle und notwendige Namensnennung ausdrücklich prüfen.
Private Verträge und personenbezogene Belege nur über eine interne Referenz
vermerken. Bei offenen Rechten das Medium zurückstellen.

| Datei | Herkunft | Rechte und Beleg | Einsatz |
| --- | --- | --- | --- |
| [ruler.svg](../episodes/EP-0000/scenes/smoke/ruler.svg) | Direkt im Projekt gezeichnet, 16.12.2026 | Keine externen Bestandteile | Technischer Test |
| [Character V1](character-v1/) | [Original](character-v1/reference.png) aus der ChatGPT-Bildauswahl des Creative Directors, zweite Variante der letzten Serie, übernommen am 17.12.2026. SVG von Hand nachgezeichnet und mit Rive CLI 1.15.0 in RML überführt. | Design freigegeben. Vor Veröffentlichung Rechte am Ausgangsmotiv und an den Referenzen prüfen. | Designreferenz |
| [Minister](minister/) und [Testszene](../tests/minister/) | Eigene Animation von Character V1 und synthetischer Aufprall ohne Samples, 17.12.2026. Inter, JetBrains Mono und Captain Comedy wie unten. | Bildrechte wie Character V1. [Rive Web](https://github.com/rive-app/rive-wasm) 2.60.0, MIT laut Paket. Lokaler Rive-Export mit Tarifhinweis zum Startbildschirm. | Interne Animationsprüfung, Stimme und Render bleiben lokal |
| [EP-0001 · Figuren und Thumbnails](../episodes/EP-0001/auswahl.md) | Sechs Entwürfe mit integrierter ChatGPT-Bildgenerierung am 16.12.2026. Eigene Textvorgaben, Figur 1 als Referenz für A bis C. Keine Medien fremder Kanäle im Bild. | Interne Entwürfe. Vor Veröffentlichung gewähltes Motiv und Nutzungsbedingungen prüfen. | Kreativauswahl |
| [Versand · Inter 700](../episodes/EP-0001/scenes/versand/Inter-700.woff2) | [The Inter Project Authors](https://github.com/rsms/inter), aus HyperFrames 0.10.46, 16.12.2026 | [SIL OFL 1.1](../episodes/EP-0001/scenes/versand/OFL-inter.txt), unverändert mit Lizenz weitergeben. Kommerzielle Filme zulässig. | Beschriftung der Vorschau und der Folge |
| [Versand · Grafik und Ton](../episodes/EP-0001/scenes/versand/) | SVG nach Figur 1 und eigene Klangsynthese in sound.ts, 16.12.2026 | Keine externen Samples. Bildreferenz wie oben. | Vorschau und Folge |
| [Versand · Daniel](../episodes/EP-0001/auswahl.md) | [ElevenLabs](https://elevenlabs.io/), Starter, 16.12.2026 | Freigegebene Einzelprobe im Projektkonto, lokal archiviert. Rechte vor Veröffentlichung prüfen. | Interne Sichtung |
| [JetBrains Mono 700](../episodes/EP-0001/scenes/versand/JetBrainsMono-700.woff2) | [The JetBrains Mono Project Authors](https://github.com/JetBrains/JetBrainsMono), aus HyperFrames 0.10.46, 16.12.2026 | [SIL OFL 1.1](../episodes/EP-0001/scenes/versand/OFL-jetbrains-mono.txt), unverändert mit Lizenz, kommerzielle Filme zulässig. | Terminal und Dockerfile |
| vor.png und nach.png | Eigene Aufnahmen der [lokalen Demo](../episodes/EP-0001/demo/index.html) vor und nach dem Klick, 16.12.2026 | Ausschließlich eigene Inhalte im Browserfenster. | Praxisteil und Pointe |
| [Otto](../brand/identity.md) | ElevenLabs Starter, 16.12.2026, Multilingual v2 | [Nutzung im bezahlten Tarif](https://elevenlabs.io/docs/overview/administration/billing). Der Take und der Kontobeleg bleiben lokal. | Erste Vollfassung |
| Arne – Curious German Explainer | ElevenLabs Starter, 16.12.2026, Multilingual v2 | [Nutzung im bezahlten Tarif](https://elevenlabs.io/docs/overview/administration/billing). Aufnahme und Kostenbeleg bleiben lokal. | Bestehende Schnittfassung von EP-0001 |
| [Captain Comedy – Vibrant and Wonderful](../scripts/voice.ts) | [ElevenLabs](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps), 17.12.2026, Eleven v3, Deutsch. Drei Takes mit Zeitmarken. | Projektkonto, lokal unter `exports/minister/`. Tarif und Stimmrechte vor Veröffentlichung prüfen. | [Standardstimme](../brand/identity.md) und Faceplant-Testfilm |
| [EP-0002 · Pilot und Layoutstudie](../episodes/EP-0002/scenes/) | Eigene Vektorkulissen, Minister, Stoß und Schriften wie oben. Ein freigegebener ElevenLabs-Aufruf mit Captain Comedy, Eleven v3, Deutsch, 17.12.2026. | Aufnahme mit Zeitmarken ausschließlich lokal in `exports/EP-0002/pilot.json`. Tarif, Stimm- und Bildrechte vor Veröffentlichung prüfen. | Interne Pilotprüfung |
| [EP-0002 · Vollfassung und Shorts](../episodes/EP-0002/drehbuch.md) | Pilot und zehn neue Abschnitte mit Captain Comedy, Eleven v3, Deutsch, 17.12.2026. Eigene Vektormotive, Rive-Figur, synthetische Geräusche und Schriften wie oben. | Ton, Zeitmarken und Exporte lokal. Vor öffentlicher Nutzung Tarif, Stimm- und Bildrechte bestätigen. | Vollfassung, drei Shorts und drei eigene Thumbnail-Entwürfe |
| [Thumbnail A](../episodes/EP-0001/art/thumb-a.png) | Auswahl aus obigen Entwürfen, 16.12.2026 | [OpenAI-Nutzungsbedingungen](https://openai.com/policies/eu-terms-of-use/), Abschnitt zu Inhalten. Nutzungsrechte Dritter bleiben zu beachten. | Motiv für EP-0001 |

Für die [Ausspracheprüfung](../docs/pronunciation.md) am 17.12.2026 wurden mit
Captain Comedy und Eleven v3 eine freigegebene MQTT-Satzprobe für EP-0002
und sieben Sammelproben zur internen Prüfung erzeugt. Quelle und Rechte wie
bei Captain Comedy oben. Rohdaten, MP3 und Zeitmarken in `exports/pronunciation/`
bleiben lokal. Die MQTT-Satzprobe wird im aktualisierten Pilot wiederverwendet.

Git LFS ist vorerst inaktiv. Vor der ersten großen, dauerhaft benötigten
Binärquelle Größe, Änderungshäufigkeit, [GitHub-Limits und Kosten](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage)
prüfen. Bei Bedarf gezielte Dateimuster vor dem ersten Commit aufnehmen und
den CI-Checkout ergänzen. Generierte Exporte bleiben auch dann lokal.
