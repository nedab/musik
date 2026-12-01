# 🎵 Musik Kurs 5–10 – Lern-App (KGS, gymnasialer Zweig, Niedersachsen)

Statische, client-seitige Lern-App für den **Musik-Kurs Klasse 5–10** an einer KGS (gymnasialer Zweig) in Niedersachsen. Vanille HTML/CSS/JS – **kein Build, keine Frameworks**, nach dem ersten Laden **offline nutzbar** (Service Worker). Fortschritt (Aufgaben, Fehlversuche, Sterne) pro Gerät in `localStorage`.

**Fachliche Grundlage:** Kerncurriculum Musik für das Gymnasium, Schuljahrgänge 5–10 (Niedersächsisches Kultusministerium, verbindlich ab 1.8.2017; cuvo.nibis.de), Doppeljahrgänge 5–6 / 7–8 / 9–10 mit den Arbeitsfeldern Singen, Instrumentalspiel, Bewegung sowie Hören/Deuten (Klang, Rhythmik/Melodik/Harmonik/Dynamik/Artikulation, Form, Kontext, Musikgeschichte).

## ⚠️ Haftungshinweis (wichtig)

Inhalte wurden **mit KI-Unterstützung erstellt (Mistral Large 4 via OpenCode)** und sind **nicht fachlich geprüft** – **keine Gewähr auf Richtigkeit**, nur **Anregung zum Üben**. Maßgeblich sind das **Kerncurriculum** und der Unterricht der Lehrkraft. (Hinweis steht auch in der App auf der Startseite und in der Fußzeile.)

## Live testen

**https://nedab.github.io/musik/**

## Aufbau nach Jahrgängen (automatisch gruppiert)

| Klasse | Themen (Topic-IDs) |
|---|---|
| 🎵 5–6 | `noten-lesen`, `klang-instrumente`, `rhythmus-takt`, `singen-stimme`, `formen-grundlagen`, `tanzen-bewegung` |
| 🎶 7–8 | `tonleitern-akkorde`, `tempo-dynamik`, `ensemble-orchester`, `formen-2`, `musik-kontext`, `grafische-notation` |
| 🎼 9–10 | `intervalle-vorzeichen`, `blues-jazz`, `mehrstimmigkeit`, `medien-technik`, `musikmarkt-kultur` |

17 Themen × 5–6 Abschnitte = ~97 Aufgaben, je mit Lernkarte (SVG/Bild), 1 Frage, 3 Hilfestufen.

## Tiefe Links (Hash-Routing, QR-Code-tauglich)

- Start: `https://nedab.github.io/musik/#/`
- Thema: `…/#/thema/noten-lesen` · Aufgabe direkt: `…/#/thema/noten-lesen/notenwerte` · Ergebnis: `…/#/thema/noten-lesen/abschluss`

## Quiz-Regeln (Scheitern möglich!)

- max. **2 Fehlversuche** pro Frage → dann Lösung anzeigen + „⚠ noch üben" markieren
- 3 Hilfestufen (jede kostet einen Stern); Sterne pro Thema = schwächster Abschnitt (3 ⭐ = erster Versuch ohne Hilfe)
- Suche filtert Kacheln tolerant; Fortschritt zurücksetzen in der Fußzeile

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Einstieg + CSP-Meta, lädt `topics.js`, `topics2.js`, `topics3.js`, `media.js`, `app.js` |
| `styles.css` | Styling (iPad 2 Spalten / Handy 1 Spalte; `svg { overflow: visible }` gegen abgeschnittenen Text) |
| `topics.js` / `topics2.js` / `topics3.js` | Inhalte nach Jahrgängen 5–6 / 7–8 / 9–10 |
| `media.js` | Bild-Zuordnung pro Abschnitt |
| `app.js` | Engine (Hash-Routing, Quiz mit Fehlversuch-Logik, localStorage, `APP_VERSION`, `richText`-Allowlist) |
| `sw.js` | Service Worker (offline; cached auch `assets/manifest.json`) |
| `assets/` | Bilder (siehe unten) |

## Grafiken & Rechtliches

- **Notenbilder** (`noten-c-dur.svg`, `noten-werte.svg`, `taktarten.svg`): **selbst erstellt mit LilyPond 2.26** → gemeinfrei, keine Quellenangabe nötig. (Kleine Einzelbilder gehen alternativ auch mit LaTeX `standalone`+`preview` bzw. `lilyglyphs`.)
- **Fotos** in `assets/`: von **Wikimedia Commons**, lokal gespeichert (offline-sicher), Lizenz + Urheber direkt unter dem Bild in der App (`media.js` → Credit-Zeile) und in der Tabelle unten.

| Datei | Motiv | Quelle / Urheber | Lizenz |
|---|---|---|---|
| `assets/geige.jpg` | Violine | „Violin, musical instrument Fortepan 92907.jpg“, Haui Balázs/Fortepan – [Commons](https://commons.wikimedia.org/wiki/File:Violin,_musical_instrument_Fortepan_92907.jpg) | CC BY-SA 3.0 |
| `assets/klavier.jpg` | Klaviatur | „Keys-piano-sh.jpg“, Maciej Korsan – [Commons](https://commons.wikimedia.org/wiki/File:Keys-piano-sh.jpg) | CC0 |
| `assets/floete.jpg` | Querflöte | „Flute with musicial notes.jpg“, Petar Milošević – [Commons](https://commons.wikimedia.org/wiki/File:Flute_with_musicial_notes.jpg) | CC BY-SA 4.0 |
| `assets/schlagzeug.jpg` | Schlagzeug | „A drum kit made by Mapex Drums…“, Mostafameraji – [Commons](https://commons.wikimedia.org/wiki/File:A_drum_kit_made_by_Mapex_Drums_-_Cacon_Photos-_Copyleft_-_Creative_Commons_01.jpg) | CC BY 4.0 |
| `assets/chor.jpg` | Chor | „Girls choir singing Christmas carols, Brisbane, 2021.jpg“, Chris Olszewski – [Commons](https://commons.wikimedia.org/wiki/File:Girls_choir_singing_Christmas_carols,_Brisbane,_2021.jpg) | CC BY-SA 4.0 |
| `assets/metronom.jpg` | Metronom | „Metronome Taktell 2.jpg“, Loubourib – [Commons](https://commons.wikimedia.org/wiki/File:Metronome_Taktell_2.jpg) | CC BY-SA 3.0 |
| `assets/gitarre.jpg` | E-Gitarre | „Newman Oltman guitar photo under tree.jpg“, Lisa-Marie Mazzucco – [Commons](https://commons.wikimedia.org/wiki/File:Newman_Oltman_guitar_photo_under_tree.jpg) | CC BY-SA 4.0 |
| `assets/noten-grundstaff.png` | Schlüssel/Notennamen | „Grand staff labeled notes.svg“, Jono4174 – [Commons](https://commons.wikimedia.org/wiki/File:Grand_staff_labeled_notes.svg) | Public Domain |

## Sicherheit (statische App)

CSP-Meta (`script-src 'self'`, `object-src 'none'`, …), keine externen Aufrufe/Cookies/PII, Eingaben escaped (`richText`-Allowlist nur für `<b> <i> <em> <strong> <br>`), SW cached nur same-origin. Details siehe `webapps/docs/08-rendering-workflow.md`.

## Neues Thema hinzufügen

Objekt in `topics*.js` ergänzen: `id`, `grade` („5–6“/„7–8“/„9–10"), `version`, `title`, `subtitle`, `keywords`, `icon` (inline SVG), `sections` (id, title, svg ODER media, card, question { q, options[3], correct, why, hints[3] }). Checker: `node scripts/check-topics.js musik` + `node scripts/check-svg.js musik` (aus `webapps/`).

## GitHub Pages (bereits eingerichtet)

Settings → Pages → Branch `main`, Root. Jeder Push deployed automatisch → `https://nedab.github.io/musik/`.

## Erstellt mit

**Mistral Large 4** (KI-Agent via **OpenCode**) im Auftrag von **nedab** – siehe Haftungshinweis.

## Versionshistorie

| Version | Änderung |
|---|---|
| v1.0.0 | Erstveröffentlichung: 17 Themen (5–6: 6, 7–8: 6, 9–10: 5), ~97 Aufgaben nach KC Musik Gymnasium Sek I, LilyPond-Notenbilder + Commons-Fotos mit Credits, Fehlversuch-Mechanik, Suche, Hash-Routing, Offline, CSP, KI-Hinweis |

## Lizenz

GPL-3.0 – siehe `LICENSE`.
