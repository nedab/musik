/* ==========================================================================
 * media.js – Bild-Zuordnung pro Abschnitt: "<topic-id>/<section-id>".
 * Fotos: assets/ von Wikimedia Commons (Lizenz siehe source + README).
 * Noten-SVGs (noten-*.svg): selbst erstellt mit LilyPond 2.26 → gemeinfrei.
 * ========================================================================== */

const MEDIA = {
  "noten-lesen/notennamen": { src: "assets/noten-c-dur.svg", alt: "C-Dur-Tonleiter auf dem Notensystem", source: "selbst erstellt mit LilyPond 2.26 – gemeinfrei" },
  "noten-lesen/bassschluessel": { src: "assets/noten-grundstaff.png", alt: "Violin- und Bassschlüssel mit Notennamen", source: "„Grand staff labeled notes.svg“, Jono4174, Public Domain – Wikimedia Commons" },
  "noten-lesen/notenwerte": { src: "assets/noten-werte.svg", alt: "Notenwerte (ganze, halbe, Viertel, Achtel)", source: "selbst erstellt mit LilyPond 2.26 – gemeinfrei" },
  "noten-lesen/taktarten": { src: "assets/taktarten.svg", alt: "Taktarten 4/4 und 3/4", source: "selbst erstellt mit LilyPond 2.26 – gemeinfrei" },
  "klang-instrumente/saiten": { src: "assets/geige.jpg", alt: "Violine (Saiteninstrument)", source: "„Violin, musical instrument Fortepan 92907.jpg“, Haui Balázs/Fortepan, CC BY-SA 3.0 – Wikimedia Commons" },
  "klang-instrumente/tasten": { src: "assets/klavier.jpg", alt: "Klaviatur", source: "„Keys-piano-sh.jpg“, Maciej Korsan, CC0 – Wikimedia Commons" },
  "klang-instrumente/blas-schlag": { src: "assets/floete.jpg", alt: "Querflöte (Blasinstrument)", source: "„Flute with musicial notes.jpg“, Petar Milošević, CC BY-SA 4.0 – Wikimedia Commons" },
  "rhythmus-takt/ostinato": { src: "assets/schlagzeug.jpg", alt: "Schlagzeug", source: "„A drum kit made by Mapex Drums…“, Mostafameraji, CC BY 4.0 – Wikimedia Commons" },
  "singen-stimme/stimmbildung": { src: "assets/chor.jpg", alt: "Kinderchor beim Singen", source: "„Girls choir singing Christmas carols, Brisbane, 2021.jpg“, Chris Olszewski, CC BY-SA 4.0 – Wikimedia Commons" },
  "tempo-dynamik/tempo": { src: "assets/metronom.jpg", alt: "Metronom", source: "„Metronome Taktell 2.jpg“, Loubourib, CC BY-SA 3.0 – Wikimedia Commons" },
  "ensemble-orchester/rockband": { src: "assets/gitarre.jpg", alt: "E-Gitarre", source: "„Newman Oltman guitar photo under tree.jpg“, Lisa-Marie Mazzucco, CC BY-SA 4.0 – Wikimedia Commons" },
  "grafische-notation/notentext-erschliessen": { src: "assets/noten-grundstaff.png", alt: "Notennamen auf beiden Schlüsseln", source: "„Grand staff labeled notes.svg“, Jono4174, Public Domain – Wikimedia Commons" }
};
