// Drei Symbole für die Zeitachse im gleichen, ruhigen Strichstil: nur Linie in Grau-Blau, kaum Fläche.
// Stil in app.css (.symbol). Der <title> erscheint beim Drüberfahren als Hinweis.

// Virus: Kreis mit acht Stacheln, Stachelspitzen als kleine Punkte
export function Infektion({ x, y, skala = 1 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${skala})`} className="symbol">
      <title>Ansteckungsgefahr: einige Kinder durften nicht kommen</title>
      <circle r={4} className="symbol-flaeche" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map(w => (
        <g key={w} transform={`rotate(${w})`}>
          <line x1={4.6} x2={7.2} y1={0} y2={0} />
          <circle cx={8} cy={0} r={0.9} className="symbol-punkt" />
        </g>
      ))}
      <circle cx={-1.3} cy={-1.1} r={0.7} className="symbol-punkt" />
      <circle cx={1.2} cy={1.2} r={0.7} className="symbol-punkt" />
    </g>
  );
}

// Regenwolke für ausgefallene Trainings; skala verkleinert sie (z. B. in Kopfzeilen)
export function Regen({ x, y, skala = 1 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${skala})`} className="symbol">
      <title>Training wegen Regen ausgefallen</title>
      <path d="M-7,5 H7 A4.5,4.5 0 0 0 7.8,-3.9 A6,6 0 0 0 -3.6,-5 A5,5 0 0 0 -7,5 Z" className="symbol-flaeche" />
      <line x1={-4} y1={8.5} x2={-5.2} y2={12} />
      <line x1={0.5} y1={8.5} x2={-0.7} y2={12} />
      <line x1={5} y1={8.5} x2={3.8} y2={12} />
    </g>
  );
}

// Drachen für die Herbstferien: Raute mit Kreuz und Schleifenschwanz
export function Herbst({ x, y, skala = 1 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${skala}) rotate(18)`} className="symbol">
      <title>Herbstferien: kein Training</title>
      <path d="M0,-11 L7,-3 L0,8 L-7,-3 Z" className="symbol-flaeche" />
      <line x1={0} y1={-11} x2={0} y2={8} className="symbol-ader" />
      <line x1={-7} y1={-3} x2={7} y2={-3} className="symbol-ader" />
      <path d="M0,8 C-4,10 4,12.5 0,15 S-3,18.5 0,20" />
      <path d="M-2.2,11.6 L2.2,10.6 M-2.2,16.6 L2.2,15.6" className="symbol-ader" />
    </g>
  );
}
