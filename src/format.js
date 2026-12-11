// Deutsche Zahlenformate (aus Autokratisierung 2026, src/konstanten.js)

const formatDe = stellen => new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: stellen,
  maximumFractionDigits: stellen,
});
const ganz = formatDe(0);
const eineStelle = formatDe(1);
const zweiStellen = formatDe(2);

export const formatZahl = v => ganz.format(v);                    // 12.345
export const formatDezimal = (v, stellen = 1) => formatDe(stellen).format(v);
export const formatIndex = v => zweiStellen.format(v);            // 0,73
export const formatProzent = v => `${ganz.format(v * 100)} Prozent`;
// echtes Minuszeichen und Plus/±, z. B. fuer Veraenderungen
export const formatDifferenz = (v, stellen = 2) =>
  `${v > 0 ? '+' : v < 0 ? '−' : '±'}${formatDe(stellen).format(Math.abs(v))}`;
// Einwohner: ab einer Milliarde in Mrd., sonst in Mio. (unter 1 Mio. in Tausend)
export const formatEinwohner = v =>
  v >= 1e9 ? `${eineStelle.format(v / 1e9)} Mrd.`
  : v >= 1e6 ? `${eineStelle.format(v / 1e6)} Mio.`
  : `${ganz.format(v / 1e3)} Tsd.`;

// Farben aus CSS-Variablen lesen (keine Hex-Werte im JS), z. B. farbe('--skala-3')
export const farbe = name =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// ISO-Datum -> „27.10.“ bzw. mit Jahr „27.10.2026“, Tag und Monat ohne führende Null
export const kurzDatum = (iso, mitJahr = false) => {
  const [j, m, t] = iso.split('-').map(Number);
  return `${t}.${m}.${mitJahr ? j : ''}`;
};
