import { Herbst } from './Symbole.jsx';

// Ferien-Symbol und Monatsmarken ueber den Spalten
// Ferien und ausgefallene Trainings: ganz leicht hellgraue Fläche über die Höhe der Grafik,
// bei den Ferien dazu das Symbol über dem Zeitraum (die Plätze bleiben leer)
export function FerienBaender({ lay, y0, y1, iconY, klein = false, iconSkala }) {
  return (
    <g className="frei">
      {lay.baender.map(b => (
        <g key={b.name}>
          <rect x={b.x0} y={y0} width={b.x1 - b.x0} height={y1 - y0} />
          {iconY !== undefined && <Herbst x={(b.x0 + b.x1) / 2} y={iconY} skala={iconSkala ?? (klein ? 0.55 : Math.min(0.85, (b.x1 - b.x0) / 30))} />}
        </g>
      ))}
      {lay.regen.map(g => (
        <rect key={'r' + g.von} x={lay.x[g.von] - lay.spalte / 2} y={y0}
          width={lay.x[g.bis] - lay.x[g.von] + lay.spalte} height={y1 - y0} />
      ))}
    </g>
  );
}

export function Monatskopf({ monate, y }) {
  return (
    <g className="achse">
      {monate.map(m => <text key={m.x} x={m.x + 1} y={y}>{m.text}</text>)}
    </g>
  );
}
