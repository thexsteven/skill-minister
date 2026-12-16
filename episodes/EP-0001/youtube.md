# Docker einfach erklärt – damit deine App auch woanders läuft

„Bei mir läuft’s.“ Ein Entwickler hat das Problem gelöst und gleich seinen ganzen Rechner geschickt. Per Post.

Geht das auch kleiner? Wir verpacken eine Webseite mit Python in ein Docker-Image. Dann starten wir den ersten Container, leiten einen Port weiter und bauen mit Docker Compose ein kleines Archiv. Zum Schluss löschen wir die beiden Container. Ob der Beleg noch da ist, siehst du im Test.

## Kapitel

00:00 Ein Rechner per Post
00:18 Warum läuft es nur beim Entwickler?
00:54 Was Docker verpackt
01:26 Container und der gemeinsame Kernel
01:50 Image oder Container?
02:25 Die erste Webseite
02:43 Dockerfile Zeile für Zeile
03:19 Image bauen und Container starten
03:42 Port 8181 und Port 8000
04:00 Den Container anhalten
04:14 Zwei Dienste mit Docker Compose
04:42 Volumes und der Testbeleg
05:21 Was gehört wohin? Der letzte Klick

## Zum Nachbauen

Verwende Docker mit Linux-Containern und Compose. Du brauchst einen leeren Ordner und die freien lokalen Ports 8181 und 8182. Der Webserver ist für diesen lokalen Versuch gedacht. Ein Klick ändert nur den Text des Knopfs. Den Beleg legen wir separat im Archiv an.

Das vollständige Dockerfile aus dem Video

```dockerfile
FROM python:3.13-alpine
WORKDIR /amt
COPY index.html .
RUN test -s index.html
CMD ["python", "-m", "http.server", "8000"]
```

Speichere eine eigene, nicht leere Webseite unter index.html im selben Ordner. Dann kannst du im Terminal das Image bauen und den Server starten.

```sh
docker build -t sm-fax:1 .
docker run -d --rm --name faxamt -p 127.0.0.1:8181:8000 sm-fax:1
```

Öffne http://127.0.0.1:8181/ und beende den Versuch anschließend mit docker stop faxamt.

## Weiterführende Dokumentation

- [Container und Images](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)
- [Dockerfile](https://docs.docker.com/reference/dockerfile/)
- [Portfreigaben](https://docs.docker.com/engine/network/port-publishing/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Volumes und Sicherungen](https://docs.docker.com/engine/storage/volumes/)

Sprecherstimme mit ElevenLabs erzeugt (Arne). Die Geschichte um das Faxamt ist erfunden.
