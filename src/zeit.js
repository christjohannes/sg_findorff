export const MONATE = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const WOCHENTAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

const tagDatum = iso => new Date(`${iso}T00:00:00Z`);
const kurz = d => `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`;

// Alle Termine plus die Trainingstage in den Ferien (gleiche Wochentage wie sonst) als freie Plätze,
// nach Datum sortiert. Ferientage haben status 'Ferien' und keine id.
export function leiste(termine, ferien) {
  const tage = new Set(termine.map(t => tagDatum(t.datum).getUTCDay()));
  const extra = [];
  ferien.forEach(f => {
    for (const d = tagDatum(f.von); d <= tagDatum(f.bis); d.setUTCDate(d.getUTCDate() + 1)) {
      if (!tage.has(d.getUTCDay())) continue;
      extra.push({
        id: null, datum: d.toISOString().slice(0, 10), tag: kurz(d), wochentag: WOCHENTAGE[d.getUTCDay()],
        ort: '', art: 'unbekannt', status: 'Ferien', hinweis: f.name, spieler: 0, gaeste: 0,
      });
    }
  });
  return [...termine, ...extra].sort((a, b) => a.datum.localeCompare(b.datum));
}

// Anwesenheit einer Person an einem Termin der Leiste (Ferientage: nie)
export const dabei = (person, t) => (t.id ? person.teil[t.id - 1] : 0);

// Gleich breite Spalten für die Leiste. Aufeinanderfolgende Ferientage werden zu einem Band.
export function zeitLayout(zeiten, x0, innen) {
  const spalte = innen / zeiten.length;
  const x = zeiten.map((t, i) => x0 + i * spalte + spalte / 2);
  const baender = [];
  zeiten.forEach((t, i) => {
    if (t.status !== 'Ferien') return;
    const letztes = baender[baender.length - 1];
    if (letztes && letztes.bis === i - 1) { letztes.bis = i; letztes.x1 = x0 + (i + 1) * spalte; }
    else baender.push({ name: t.hinweis, von: i, bis: i, x0: x0 + i * spalte, x1: x0 + (i + 1) * spalte });
  });
  // aufeinanderfolgende ausgefallene Trainings teilen sich eine Regenwolke
  const regen = [];
  zeiten.forEach((t, i) => {
    if (t.status !== 'Regen') return;
    const g = regen[regen.length - 1];
    if (g && g.bis === i - 1) { g.bis = i; g.x = (lay_x(g.von) + x[i]) / 2; }
    else regen.push({ von: i, bis: i, x: x[i] });
  });
  function lay_x(i) { return x[i]; }
  const monate = [];
  zeiten.forEach((t, i) => {
    const m = Number(t.datum.slice(5, 7));
    if (i === 0 || m !== Number(zeiten[i - 1].datum.slice(5, 7))) monate.push({ x: x0 + i * spalte, text: MONATE[m - 1] });
  });
  return { spalte, x, baender, regen, monate, ende: x0 + innen };
}
