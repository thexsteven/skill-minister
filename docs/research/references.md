# Welche Teile der fünf Referenzen helfen der Pilotfolge?

Stand 16.12.2026 · Quellcode- und Dokumentenprüfung. Die Links fixieren den
geprüften Commit des Hauptzweigs, bei HyperFrames den Stand des installierten
Tags v0.10.46. Keine fremden Projekte ausgeführt oder übernommen.

**Für die erste Folge lohnt sich eine gemeinsame Zeitbasis am meisten.**
ElevenLabs liefert Zeitmarken, die Vorschau, Untertitel, Figur und Export
gemeinsam nutzen können. Die offene Frage ist, ob eine Rive-Figur beim
Springen in der Szene immer dieselbe Pose zeigt.

## 1 · mattpocock/course-video-manager

[Aufbau und Betriebsarten](https://github.com/mattpocock/course-video-manager/blob/620491d54d0e0f33edf4bd3295178eb53cd7bbf2/README.md) ·
[Hochkant-Export](https://github.com/mattpocock/course-video-manager/blob/620491d54d0e0f33edf4bd3295178eb53cd7bbf2/apps/local/app/services/render-vertical-video-service.ts) ·
[Publikation](https://github.com/mattpocock/course-video-manager/blob/620491d54d0e0f33edf4bd3295178eb53cd7bbf2/apps/local/app/services/course-publish-service.ts)

- Der Kurs gliedert sich in Abschnitte und Lektionen. Planung funktioniert ohne
  Medienbestand. Das Datenpaket kapselt Datenbankzugriffe, die lokale Anwendung
  und ein separater Prozess erledigen Aufnahme, Transkription und Export.
  Für uns genügt eine episode.json pro Folge.
- Beim Hochkantvideo laufen Montage, Audiobearbeitung, Overlay-Rendering und
  Zusammenführung getrennt. Remotion zeichnet etwa Untertitel und Definitionskarten.
  Wir trennen die Eingaben, sparen uns aber einen zweiten Renderdienst.
- Die [Untertitelaufteilung](https://github.com/mattpocock/course-video-manager/blob/620491d54d0e0f33edf4bd3295178eb53cd7bbf2/apps/local/app/lib/subtitle-chunks.ts)
  verteilt lange Segmente zeitlich gleichmäßig. Vorschau und Export teilen sich
  die Funktion. Wir übernehmen die gemeinsame Berechnung als Muster und
  verwenden gemessene Wortgrenzen, damit Sprechpausen erhalten bleiben.
- Die [Exportprüfung](https://github.com/mattpocock/course-video-manager/blob/620491d54d0e0f33edf4bd3295178eb53cd7bbf2/apps/local/app/features/animatic/animatic-export.ts)
  sperrt fehlende Bilder und provisorische Sprechzeiten. Entsprechend sollte
  ein veraltetes Alignment den finalen Export mit konkreter Ursache stoppen.
- Der Publish-Dienst bündelt eine Fassung und synchronisiert sie unter anderem
  mit Dropbox. [Tests für veraltete Exporte](https://github.com/mattpocock/course-video-manager/blob/620491d54d0e0f33edf4bd3295178eb53cd7bbf2/apps/local/app/services/course-publish-service-stale-export.test.ts)
  sind ein gutes Vorbild. Bei uns genügt die Zuordnung des Reviews zu einem
  eindeutigen Export. Ein Plattform-Upload bleibt eine separate Entscheidung.

## 2 · mattpocock/skills

[Überblick](https://github.com/mattpocock/skills/blob/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3/README.md) · [Prototype](https://github.com/mattpocock/skills/blob/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3/skills/engineering/prototype/SKILL.md) ·
[Triage](https://github.com/mattpocock/skills/blob/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3/skills/engineering/triage/SKILL.md) ·
[Research](https://github.com/mattpocock/skills/blob/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3/skills/engineering/research/SKILL.md)

Eine kurze Beschreibung steuert die Skill-Auswahl. Details liegen bei Bedarf
in weiteren Dateien. Prototype trennt eine Frage zum Zustandsmodell von einer
Frage zur Optik. Triage unterscheidet fehlende Informationen, menschliche
Entscheidungen und ausführbare Arbeit. Research verlangt Primärquellen.

Jeder Spike erhält eine Frage, einen messbaren Versuch und eine Entscheidung.
Agenten prüfen die Technik, der Creative Director beurteilt Stimme, Gestaltung
und Publikation. Der bestehende Skill `hyperframes-production` genügt. Die
Sammlung liefert Prozesswissen, keine Medien-Engine oder Audiozeitbasis.
Ein zusätzliches Labelsystem lohnt sich erst bei mehr offenen Aufgaben.

## 3 · mattypark/Motion-graphics-skill

[Produktionsablauf](https://github.com/mattypark/Motion-graphics-skill/blob/5db5896235cb2894dab70a94e89d004dfc28d444/README.md) ·
[Regieanweisungen](https://github.com/mattypark/Motion-graphics-skill/blob/5db5896235cb2894dab70a94e89d004dfc28d444/skills/motion-video-director/SKILL.md) ·
[Vorschauprogramm](https://github.com/mattypark/Motion-graphics-skill/blob/5db5896235cb2894dab70a94e89d004dfc28d444/skills/motion-video-director/scripts/preview.mjs)

Das Playbook verbindet Skript, Plan, Medien, Vorschau, Mischung und Endkontrolle.
Eine zeitabhängige Zeichenfunktion erzeugt Canvas- oder Three.js-Bilder im
Browser. FFmpeg verarbeitet die Frames. Das Vorschauprogramm erwartet einen
eigenen Renderer und baut aus Einzelbildern eine Kontaktübersicht.

- Für unsere Sichtung reichen zunächst Bilder vor, auf und nach einem Schnitt
  sowie ein kurzer Clip mit Ton. Beides mit dem Storyboard abgleichen.
- Das Playbook vergleicht eine zeitcodierte Transkription mit dem Skript. Für
  erzeugte Sprache zuerst das Alignment der Synthese prüfen. Eine zweite
  Transkription, Demucs und ein paralleler Renderer sind dafür verzichtbar.
- Die Prüfpunkte Skript, Storyboard und Vorschau passen in die vorhandene
  review.md. Der Endpunkt dieses Ablaufs ist eine geprüfte Datei.

## 4 · remotion-dev/remotion

[Frame-Zeit](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/core/src/use-current-frame.ts) ·
[Sequence](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/core/src/Sequence.tsx) ·
[Renderablauf](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/renderer/src/render-media.ts) ·
[Zusammenführung](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/renderer/src/stitch-frames-to-video.ts)

React-Komponenten beschreiben das Bild für einen bestimmten Frame. Eine
Sequence verschiebt die lokale Zeit ihrer Kinder. Der Renderer erzeugt
Einzelbilder und führt sie mit Audio zusammen. Figur und Textzeile lassen
sich über Props mit denselben Daten wie die HTML-Szene versorgen. Den
Szenenoffset nur einmal anwenden.

- Das [Caption-Format](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/captions/src/caption.ts) kennt Text,
  Millisekunden und optionale Messwerte. [SRT-Ausgabe](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/captions/src/serialize-srt.ts)
  ist als Bibliotheksfunktion verfügbar. Erst prüfen, ob sie den Aufwand
  einer weiteren Abhängigkeit rechtfertigt.
- [@remotion/rive 4.0.550](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/rive/package.json) hat eine
  [Canvas-Komponente](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/rive/src/RemotionRiveCanvas.tsx).
  Sie steuert eine lineare Animation per Frame-Differenz und verweist für WASM
  auf unpkg. Eine lokale .riv allein belegt daher weder Offline-Betrieb noch
  Gleichwertigkeit mit einer State Machine. Die [Tests](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/packages/rive/src/test/RemotionRiveCanvas.test.ts)
  ersetzen keinen Vergleich derselben Zustandsfolge.
- Den gleichen lokalen Rive-Zeichencode in beiden Umgebungen verwenden.
  React erst nach messbarem Vorteil in die Produktion einführen. Lokaler
  Export genügt, Hosting und Veröffentlichung sind außerhalb des Versuchs.

## 5 · heygen-com/hyperframes

[Projekt](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/README.md) · [Zeitmodell](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/docs/concepts/determinism.mdx) ·
[FrameAdapter](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/docs/concepts/frame-adapters.mdx) ·
[Audiomischung](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/packages/engine/src/services/audioMixer.ts)

HTML-Kompositionen verbinden lokale Medien, getaktete Clips und steuerbare
Animationen. Der Browser stellt einen bestimmten Zeitpunkt dar, die Engine
mischt Audio mit FFmpeg. Die CLI unterstützt Prüfung, Vorschau und Rendering.

- [Audioanleitung](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/docs/guides/voice-and-audio.mdx) und
  [Untertitelleitfaden](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/docs/guides/captions-and-recuts.mdx) behandeln auch
  Transkription. Hier genügt ein lokaler Audioclip mit vorbereiteten Textzeiten.
  Für die Sichtung interessiert die Lesedauer stärker als ein zusätzlicher Effekt.
- Ein eigener FrameAdapter ist laut Dokumentation eine experimentelle
  Schnittstelle für eigene Hosts. Ein Plug-in für Rive im Standard-CLI-Render
  lässt sich daraus nicht ableiten. Der [Seek-Dispatcher](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/packages/core/src/runtime/adapters/seek-dispatch.ts)
  kennt `hf-seek`, Zeit in Sekunden und synchron registriertes `waitUntil`.
  Prüfen, ob die Komposition das Ereignis in Vorschau und Export zuverlässig
  empfängt und auf das Zeichnen wartet.
- `npm run check` und der Pixeltest von EP-0000 bleiben die Basis.
  Sie prüfen keine Audiospur, keine Rive-Zustände und keine zweite Engine.
  Native Vorschau und lokales MP4 haben Vorrang vor gehosteten Freigabelinks.

## Nutzungsrechte und Grenzen

| Quelle | Befund | Konsequenz |
| --- | --- | --- |
| [Course Video Manager](https://github.com/mattpocock/course-video-manager/blob/620491d54d0e0f33edf4bd3295178eb53cd7bbf2/README.md) und [Motion-graphics-skill](https://github.com/mattypark/Motion-graphics-skill/blob/5db5896235cb2894dab70a94e89d004dfc28d444/README.md) | Im jeweiligen Stamm und README keine allgemeine Lizenz gefunden. | Nur beobachtete Arbeitsweisen eigenständig umsetzen. Vor Übernahme von Code, Skill-Text oder Assets Rechte einholen. [GitHub zum fehlenden Lizenztext](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) |
| [mattpocock/skills](https://github.com/mattpocock/skills/blob/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3/LICENSE) | MIT | Bei Übernahme wesentlicher Teile Copyright- und Lizenzhinweise beibehalten. |
| [Remotion](https://github.com/remotion-dev/remotion/blob/ae93df89bdcfbf913332324a0a72ae837134b78a/LICENSE.md) | Eigene Lizenz. Einzelpersonen, gewinnorientierte Firmen mit bis zu drei Beschäftigten und weitere genannte Gruppen sind im geprüften Stand kostenlos berechtigt. | Die nicht kommerzielle Evaluation ist vorgesehen. Vor Produktion Version, Rechtsträger und Teamgröße erneut prüfen. Beschränkungen für Derivate und angekündigte Änderungen beachten. |
| [HyperFrames](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/LICENSE) | Apache 2.0 | Bei Weitergabe des Codes Lizenz, relevante Hinweise und Kennzeichnung eigener Änderungen beachten. |
| [Rive Web Runtime](https://github.com/rive-app/rive-wasm/blob/master/LICENSE) und [Editor](https://rive.app/pricing) | MIT für die Runtime. Der kostenlose Export sieht laut Tarifseite einen Rive-Splashscreen vor. | Eigenen geometrischen Platzhalter verwenden. Splashscreen beim Test protokollieren und vor Produktion Tarif klären. |
| [ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i) | Der kostenlose Plan enthält keine kommerzielle Lizenz. Für bezahlte Pläne gelten Bedingungen und Ausnahmen, besonders für Beta-Dienste. | Für veröffentlichte Takes Erstellungszeitpunkt, Tarif, Modellstatus und Stimmrechte belegen. |

Die Prüfung betrifft die genannten Fassungen. Musik, Fonts, Stimmen und
Animationen separat im [Medienverzeichnis](../../assets/README.md) festhalten.
