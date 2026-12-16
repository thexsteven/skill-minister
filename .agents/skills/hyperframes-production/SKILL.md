---
name: hyperframes-production
description: Prüfe, zeige oder rendere eine lokale Skill-Minister-Episode mit HyperFrames. Verwende diesen Skill für den technischen Smoke-Test oder eine konkrete EP-ID, nicht für die Themenfindung oder Veröffentlichung.
---

Arbeite im Repository-Stamm. Lies die angeforderte episode.json und prüfe mit
`npm run validate` alle Szenen- und Assetpfade. Bei einer fehlenden Szene benenne
die Lücke. Verwende EP-0000 nur für den technischen Test.

- Für EP-0000 führt `npm run check` die Projektprüfungen aus. Für einen angeforderten
  Rendertest folgt `npm run smoke`. Der Test überschreibt nur exports/smoke.mp4.
- Für echte Folgen lies die Produktionsanleitung unter docs/workflows/production.md.
  Ermittle aus scenes[].file den Ordner der angeforderten index.html.
  Führe `npx hyperframes check <Ordner> --strict` aus, dann für die Sichtung
  `npx hyperframes preview <Ordner>`. Bei mehreren Szenen eine Einzelszene
  als solche kennzeichnen. Es gibt noch keinen automatischen Zusammenschnitt.
- Rendere einen beauftragten Entwurf mit `npx hyperframes render <Ordner> --quality draft --output exports/<ID>-<Szene>.mp4`.
  Vergleiche Dauer, Maße, Bildrate und Tonspuren per ffprobe mit dem Storyboard.
  Prüfe die Schnittpunkte visuell. Melde Dateipfad, Prüfung und Abweichungen.

Halte die Freigabegrenzen in AGENTS.md ein. Ein bestandener Test ändert keinen
Review-Status und löst keine Veröffentlichung aus.
