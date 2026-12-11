// Halle = drinnen, alle anderen Orte (Kunst, Hockey, Kunst/Halle, ohne Angabe) = draußen
export const ORTE = [
  { art: 'draussen', name: 'Draußen', farbe: '--gruen-2' },
  { art: 'drinnen', name: 'Drinnen (Halle)', farbe: '--skala-9' },
];
export const ortArt = t => (t.art === 'Halle' ? 'drinnen' : 'draussen');
export const farbeOrt = t => `var(${ORTE.find(o => o.art === ortArt(t)).farbe})`;
