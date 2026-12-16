# GitHub-Flow für eine Person

`main` hält den geprüften Stand. Nach der Initialisierung von dort einen kurzen
Themenbranch abzweigen. Ein zusätzlicher Integrationsbranch entfällt.

| Branch | Zweck |
| --- | --- |
| `feat/*` | Neue Funktion oder Vorlage |
| `fix/*` | Fehlerbehebung |
| `refactor/*` | Strukturänderung bei gleichem Verhalten |
| `docs/*` | Dokumentation |
| `content/*` | Größere redaktionelle Änderung oder Episode |

```sh
git status -sb
git switch -c content/ep-0001
npm run check
git diff --check
```

Nur zusammengehörige Dateien gezielt stagen, mit `git diff --cached` prüfen und
klein committen. Conventional Commits verwenden, etwa
`feat: add reusable scene transition` oder `docs: document pilot sources`.

Vor dem Zusammenführen die [PR-Vorlage](.github/pull_request_template.md)
ausfüllen. Bei größeren Änderungen kann Codex nach Freigabe einen PR gegen
`main` erstellen. Die anschließende Prüfung erfolgt getrennt durch den
Creative Director oder in einem eigenen Review-Auftrag. Erst nach bestandenen
Checks und Review zusammenführen.

Bis zur Freigabe eines privaten GitHub-Repositories bleibt der Ablauf lokal.
Dazu den Branch mit `git diff main...HEAD` prüfen. Keine automatische
Remote-Erstellung, Pushes oder Veröffentlichungen.
