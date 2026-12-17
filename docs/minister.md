# Skill Minister steuern

[Einrichtung und Befehle](../README.md#character-v1-in-rive) ·
[Character Bible](../brand/character-bible.md) ·
[Rive Editor](https://editor.rive.app/file/skill-minister-rig/2805530)

## Rig und Playground

Das Artboard `Minister` misst 2460 × 1700. Rechts bleibt Raum für den Sturz.
Links und rechts gelten aus Sicht des Publikums. Unter `Schwerpunkt` sitzen
Wirbelsäule und beide Hüften. Die Wirbelsäule führt Hals und Schultern.
Jeder Arm hat Schulter, Ellbogen, Handgelenk und austauschbare Handformen.
Jedes Bein hat Hüfte, Knie und Knöchel. Hals und `Neigung` steuern den Kopf.
Die Augen mit ihren Pupillen, die Lider, Brauen und Mundformen sind einzeln
editierbar. Der herabhängende linke Arm verwendet die gespiegelte Ärmelvorlage.
`Verlegen Arm` bewahrt die Hand am Kopf aus dem freigegebenen Design.

Im [Playground](http://127.0.0.1:4177/) links die Bewegung wählen. Rechts
Ausdruck, Mund und Blinzeln kombinieren. Für den Einzeltest diese Zusätze
auf der Voreinstellung lassen. **Jetzt hinfallen** setzt die gewählte Variante
an das aktuelle Bild. Mit dem Schieber und den Pfeilen einzelne Bilder prüfen.
Der Ton spielt beim Vorwärtslauf. Eine neue Bewegung verwirft den Teststurz.

## Rive in Echtzeit

Im Editor die State Machine `Minister` und die Instanz `Controls / Default`
verwenden. Alle fünf Ebenen lesen Zahlen. Null lässt die jeweilige Ebene ruhen.
Die Standardinstanz startet mit `body = 1`.

| Parameter | Werte und Timeline-Namen |
| --- | --- |
| `body` | 1 `idle`, 2 `explain`, 3 `point_left`, 4 `point_right`, 5 `embarrassed`, 6 `nervous`, 7 `panic`, 8 `facepalm`, 9 `stumble` |
| `expression` | 1 `confused`, 2 `sarcastic` |
| `speech` | 1 `talk`, 2 `mouth_MBP` (geschlossen), 3 `mouth_AA`, 4 `mouth_EE`, 5 `mouth_OH`, 6 `mouth_Mund` (Grinsen) |
| `blink` | 1 `blink` für zehn Bilder, danach auf 0 stellen |
| `fall` | 1 bis 4 gemäß Tabelle unten |

`idle`, `nervous` und `talk` laufen in Schleifen. Einmalige Gesten über 0
neu starten. Für den Sturz `fall` setzen, mindestens einen Abspielschritt
warten und wieder auf 0 stellen. Die Maschine spielt automatisch `get_up`
und gibt den Körper wieder frei. Im Editor läuft die unterliegende Geste
dabei zeitlich weiter. Der Playground und HyperFrames pausieren die Geste
bildgenau über die separate Körperzeit.

Die CLI zählt bei `--advance` Schritte von 1/60 s. Der folgende Aufruf zeigt
das Stolpern während der Erklärung mit laufender Sprechbewegung.

```sh
rive assets/minister --data=body=2 --data=speech=1 --advance=40 --data=fall=2 --advance=2 --data=fall=0 --advance=42 --screenshot=exports/minister-trip.png --scale=0.25
```

## Einzelbilder und HyperFrames

[Steuerung](../scripts/minister.ts) und [Testszene](../tests/minister/index.html)
verwenden ganze Frames ab 0 mit 30 fps. Die Timelines sind mit Namen exportiert.
Der lokale [Loader](../tests/minister/load.js) lädt WASM und RIV aus demselben
Verzeichnis. Beispiel im vorbereiteten Szenenordner mit einem Canvas `actor`
in Artboard-Größe und einem Modulskript

```js
import { load } from "./assets/load.js";
import { end, impact, poseAt } from "./assets/minister.js";

const actor = await load(document.querySelector("#actor"));
const cues = [{ start: 63, variant: "minister_faceplant" }];
function draw(frame) {
  const { body } = poseAt(frame, cues);
  actor.draw(frame, {
    body: body < 96 ? "explain" : "point_right",
    offset: body < 96 ? 0 : 96,
    expression: "confused",
    mouth: "talk",
    blink: (frame + 48) % 99,
    cues,
  });
}
draw(impact(cues[0])); // 74
draw(end(cues[0]));    // 117, Körperbild 63
```

`offset` ist der Gestenbeginn in Körperzeit. `blink` zählt lokal von 0 bis 9.
Jeder Aufruf stellt zuerst die Grundpose her und setzt die Timeline-Zeiten
absolut. Unterbrechungen blenden in drei Bildern ein und in vier Bildern aus.
Sprachspur, Mund, Blinzeln und Grafiken behalten die absolute Szenenzeit.
Bei `hf-seek` die Zeit mit `Math.floor(time * 30 + 1e-6)` umrechnen.
Die Testszene registriert die Ladezusage unter `window.__hf.buildReady`.

| fall | Variante | Aufprall ab Start | Beginn von get_up | Geste wieder aktiv |
| --- | --- | ---: | ---: | ---: |
| 1 | `minister_faceplant` ohne Anlass | +11 | +23 | +54 |
| 2 | `faceplant_trip` über den Fuß | +18 | +34 | +65 |
| 3 | `faceplant_slide` wegrutschen | +20 | +28 | +59 |
| 4 | `faceplant_fold` weiche Knie | +14 | +33 | +64 |

Für eine Folge liefert `planFalls(9600, 1702, 4, 240)` vier Stürze in
9 600 Bildern mit Seed 1702 und mindestens 240 freien Bildern zwischen
Aufstehen und nächstem Sturz. Anzahl 3 bis 5, Standard 3, Standardabstand
90 Bilder. Der Planer reserviert je 30 Bilder am Anfang und Ende sowie
Spielraum für unregelmäßige Abstände. Zu kurze Folgen lösen einen Fehler aus.
Die gewählten `{ start, variant }` in der Folge sichern. Manuelle Einsätze
chronologisch und ohne Überlappung angeben. Für einen gewünschten Kontaktframe
den Wert aus der dritten Spalte vom Kontaktframe abziehen.

Den 200-ms-Stoß in HyperFrames als eigene Tonspur bei `impact(cue) / 30`
platzieren. Die [Testszene](../tests/minister/scene.ts) nutzt den lokalen
Arne-Take von 00:01:12,500 bis 00:01:22,500 aus
[EP-0001](../episodes/EP-0001/research.md). Die vier Mundformen folgen hier
dem Pegel pro Bild. Eine spätere Phonemspur kann direkt die Mundnamen liefern.
Das optionale Krawatterichten ist noch keine eigene Animation.

## Sichtung vom 17.12.2026

Lokaler Test in 1920 × 1080. Zeitangaben als Sekunden und Frame ab 0.

| Zeit | Befund |
| --- | --- |
| 2,100 s · 63 | Die offene Erklärgeste wird unterbrochen. |
| 2,433 s · 73 | Blick nach unten, der Bart ist noch über dem Boden. |
| 2,467 s · 74 | Brillenrand und Bart am Boden. Kurzer dumpfer Stoß unter der weiterlaufenden Stimme. |
| 2,867 s · 86 | Aufstehen beginnt aus der gemeinsamen Bodenpose. |
| 3,200–3,500 s · 96–105 | Nach der Interpolationskorrektur bleiben die Schuhe am Boden. Der Kopf kommt an der Grafik vorbei. |
| 3,900 s · 117 | Die unterbrochene Geste setzt wieder ein. |
| 9,200 s · 276 | Alle drei Bestandteile und das Container-Ergebnis bleiben lesbar. |

Der Browsertest vergleicht zwölf Vorwärts- und Rückwärtssprünge anhand der
Canvas-Pixel und prüft den Bodenkontakt der vier Varianten und des Aufstehens.
Der Videotest prüft alle 300 Zeitmarken, den Kontaktbereich und den Ton gegen
die Einzelspuren. Die Ergebnisse gelten für diese Testszene auf diesem System.
Eine kreative Freigabe der Bewegungen steht aus.
