# ADR 001 · Sprache, Figur und Rendering

16.12.2026 · Beschluss des Creative Directors mit offenen technischen Prüfungen

## Ausgangslage

EP-0000 belegt die lokale Bildausgabe. Für den Piloten brauchen wir zusätzlich
Sprache, Untertitel und eine wiederverwendbare Figur. Die [Quellenanalyse](../research/references.md)
zeigt zwei Risiken. Die gesprochene Fassung kann vom geschriebenen Text abweichen.
Eine Animation kann beim Rückwärtssprung eine andere Pose zeigen als beim Abspielen.

| Bereich | Entscheidung | Wann erneut prüfen? |
| --- | --- | --- |
| Voiceover | ElevenLabs ist verbindlich. Pro freigegebenem Take Audio und Zeitmarken gemeinsam beziehen. Erneute Vorschau und Render verwenden lokale Dateien. | Unbrauchbares Alignment blockiert den Take. Erst Aussprache und Text prüfen. Weitere kostenpflichtige Anfragen brauchen Freigabe. |
| Charakter | Rive ist der erste Evaluationskandidat. Mit eigener geometrischer Testfigur beginnen. Endgültiges Design und Einführung bleiben offen. | Erst nach erfolgreichen Zustandstests, Zeitsprüngen, Offline-Export und Klärung der Editorbedingungen entscheiden. |
| Rendering | HyperFrames 0.10.46 bleibt die bevorzugte Engine. Remotion erhält einen begrenzten Vergleich mit identischen Eingaben. | Ein Wechsel erfordert belegbaren Vorteil, geklärte Lizenz und eine neue Entscheidung. Keine dauerhafte Doppelimplementierung. |

## Folgen für die Arbeit

- Keine Wahl einer Stimme, kein Stimmklon, kein Vertrag und kein automatischer
  API-Aufruf durch diese Entscheidung. Skript, Stimme, Modell, Datenübertragung,
  Tarif und Kostenrahmen vor dem ersten echten Take klären. Keine echten
  Sprachdaten, API-Schlüssel oder Anbieterantworten in Git oder CI.
- Die [Zeitbasis](../architecture/timeline.md) ist zunächst ein Versuchsaufbau.
  Das bestehende Episodenschema, der technische Smoke-Test, die npm-Abhängigkeiten
  und der Veröffentlichungsablauf bleiben erhalten. Keine Provider-Abstraktion,
  Datenbank oder eigene Studio-Oberfläche.
- Vor der Pilotproduktion Ergebnisse zu Wortzeiten, Rive und Renderer mit
  Messwerten nachtragen. Kreative Entscheidungen bleiben separat. Die Freigabe
  eines Tests erlaubt weder die kommerzielle Nutzung noch eine Publikation.
