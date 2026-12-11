// DATEN – hier bei Bedarf anpassen (danach neu bauen)
export const WIDGET_ID = 'rnd-fussball-teilnahme-2026';   // muss exakt zur iFrame-id in output/embedding.txt passen

export const TEXTE = {
  titel: 'SG Findorff E-Jugend',
  grafik: 'Christ',
  quelle: 'Teilnahmelisten E3/E4 2017er',
  hinweis: 'Zwei Trainings (17.11., 19.11.) fielen wegen Regen aus',
};

// Trainings, bei denen einige Kinder wegen Ansteckungsgefahr nicht kommen durften
export const ANSTECKUNG = ['2026-12-01', '2026-12-08'];

// Ferien ohne Training (ISO-Datum, von und bis einschließlich)
export const FERIEN = [{ name: 'Herbstferien', von: '2026-10-09', bis: '2026-10-26' }];

// n = Zahl der gespielten Trainings, von/bis = erster und letzter Termin (z. B. „18.8.“, „10.12.2026“)
export const ANSICHTEN = [
  {
    id: 'ball',
    knopf: 'Ranking',
    titel: 'Wer war wie oft dabei?',
    unterzeile: ({ n, von, bis }) => `Anwesenheit bei ${n} Trainings vom ${von} bis ${bis}, ein Ball je Training`,
  },
  {
    id: 'feld',
    knopf: 'Spielfeld',
    titel: 'Wer ist dem Tor am nächsten?',
    unterzeile: ({ n }) => `Je mehr Trainings, desto näher am Tor. Ein Ball je Spieler, Mittellinie = die Hälfte von ${n} Trainings`,
  },
  {
    id: 'abende',
    knopf: 'Trainings',
    titel: 'Wie voll war das Training?',
    unterzeile: ({ von, bis }) => `Teilnehmende je Training, ${von} bis ${bis}. Ball = Spieler, blasser Ball = Trainer`,
  },
  {
    id: 'spieler',
    knopf: 'Spieler',
    titel: 'Wer sammelt die meisten Trainings?',
    unterzeile: ({ n }) => `Gesammelte Trainings über die Saison, von insgesamt ${n}. Alle Spieler hellgrau, die gewählte Person in Blau`,
  },
];
