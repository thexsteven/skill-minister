# Arbeitsanweisung für Skill Minister

Der Creative Director entscheidet über Figur, Sprache, Stil und Veröffentlichung.
KI unterstützt die Produktion verständlicher Erklärungen zu KI, Softwareentwicklung,
Automatisierung und Informatik. [Markenkern](brand/identity.md) und
[Produktionsablauf](docs/workflows/production.md) sind die fachlichen Referenzen.

## Vor einer Änderung

1. Auftrag, Git-Status, betroffene Episode und einschlägige Dateien lesen. Fremde
   Änderungen erhalten. Unklare APIs anhand der installierten Version und offizieller
   Dokumentation prüfen.
2. Bestehende Szenen, Grafiken, Animationen und Skills auf Wiederverwendung prüfen.
   Die kleinste vollständige Änderung wählen. Eine Abstraktion erst bei konkretem
   Wiederverwendungsbedarf einführen. Keine vorsorglichen Dienste oder Fallbacks.
3. [Git- und PR-Regeln](CONTRIBUTING.md) einhalten. Größere Arbeiten auf einem
   Themenbranch vorbereiten und separat reviewen lassen.

## Umsetzung

- TypeScript mit strikter Typprüfung, ESM, zwei Leerzeichen und LF. Relative
  Dateipfade mit exakter Schreibweise verwenden. Für Skripte und Tests die in
  Node 24 direkt ausführbare TypeScript-Teilmenge verwenden.
- Episodendaten bleiben in der Folge. Das ausführbare Schema in scripts/episode.ts
  ist maßgeblich. Bei neuen Regeln positive und negative Tests ergänzen.
- Animationen müssen beim Sprung an dieselbe Zeit dasselbe Bild liefern.
  Lokale Medien, eindeutige IDs und definierte Laufzeiten verwenden. Wiederverwendbare
  Bewegungen von Text und Episodendaten trennen. Keine Laufzeitdownloads.
- Nie Secrets, private Rohdaten oder Render-Caches einchecken. Keine Schlüssel
  in Ausgaben, Screenshots oder Prompts. Externe Medien gemäß [Rechtenachweis](assets/README.md)
  dokumentieren. Unklare Rechte vor dem Einsatz klären.

## Redaktion und Freigabe

- Jede überprüfbare Kernaussage mit einer belastbaren, möglichst primären Quelle
  abgleichen. Datum, Version und Einschränkungen festhalten. Beispiele nachstellen
  und Unsicherheit kennzeichnen. Ein valider Link belegt keine Aussage.
- Vor Änderungen an der Figur mit freigegebenen Referenzen abgleichen. Fehlen diese,
  Varianten als Entwurf vorlegen. Keine eigenständige Festlegung von Aussehen,
  Persönlichkeit, Markenfarben, Stimme oder Tonalität.
- Bei der Sichtung Verständlichkeit, Lesbarkeit im Zielformat, Timing, Ton und
  Charakterkonsistenz prüfen. Befunde mit Timecodes festhalten. Nur tatsächlich
  erfolgte Prüfungen eintragen. Creative Review bleibt beim Creative Director.
- Lokale, reversible technische Arbeit ist zulässig. Keine destruktiven Git-Befehle.
  Für kostenpflichtige Dienste, Übertragung an Dritte, Remote-Erstellung, Push,
  externe PRs oder Publikation ist eine ausdrückliche Freigabe erforderlich.
  Eine Freigabe für einen Schritt gilt nur für diesen Schritt.

## Definition of Done

- Umfang erfüllt, Diff und Git-Status geprüft, keine versehentlichen Artefakte.
- `npm run check` bestanden. Für Änderungen an Szene oder Renderer zusätzlich
  `npm run smoke` und die betroffene Szene selbst prüfen. Das Testvideo belegt
  ausschließlich die Funktion der Testszene.
- Geänderte Befehle in README, Prozessregeln im Workflow und Entscheidungen am
  zuständigen Ort aktualisieren. Keine parallelen Regelkopien.
- Durchgeführte Tests, Einschränkungen und ausstehende Entscheidungen nennen.
  Fehlgeschlagene oder ausgelassene Prüfungen transparent ausweisen.
