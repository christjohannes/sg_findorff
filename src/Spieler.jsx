import { useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Tooltip } from './Tooltip.jsx';
import { FerienBaender, Monatskopf } from './Zeit.jsx';
import { Regen } from './Symbole.jsx';
import { useZeiger } from './hooks/useZeiger.js';
import { FERIEN } from './daten.js';
import { dabei, leiste, zeitLayout } from './zeit.js';

const LINKS = 26;
const OBEN = 40;
const UNTEN = 8;

// Eine Liniengrafik: gesammelte Trainings über die Saison, als Treppe.
// Alle Spieler hellgrau im Hintergrund, die gewählte Person in Blau.
export function Spieler({ daten, breite }) {
  const { ref, tip, zeigen, weg } = useZeiger();
  const svgRef = useRef(null);
  const personen = daten.spieler;
  // Dropdown alphabetisch (Index in der nach Häufigkeit sortierten Liste bleibt der Schlüssel)
  const alphabetisch = useMemo(
    () => personen.map((p, i) => i).sort((a, b) => personen[a].name.localeCompare(personen[b].name, 'de')),
    [personen]
  );
  // vorausgewählt: der alphabetisch erste Spieler
  const [wahl, setWahl] = useState(() => alphabetisch.find(i => !personen[i].gast));
  const [nah, setNah] = useState(null);   // { person, k } unter dem Zeiger
  const zeiten = useMemo(() => leiste(daten.termine, FERIEN), [daten]);
  const n = zeiten.filter(t => t.status === 'gespielt').length;
  const hoehe = Math.round(Math.max(300, Math.min(420, breite * 0.6)));
  const lay = zeitLayout(zeiten, LINKS, breite - LINKS - 4);
  const y = d3.scaleLinear().domain([0, n]).range([hoehe - UNTEN, OBEN]);

  // Verlauf je Person: Treppe mit einem Wert je Termin der Leiste
  const verlauf = useMemo(() => personen.map(p => {
    let summe = 0;
    const werte = zeiten.map(t => { summe += t.status === 'gespielt' ? dabei(p, t) : 0; return summe; });
    return { p, werte };
  }), [personen, zeiten]);

  const treppe = d3.line().curve(d3.curveStepAfter);
  const pfad = werte => treppe([[LINKS, y(0)], ...werte.map((w, i) => [lay.x[i], y(w)]), [lay.ende, y(werte[werte.length - 1])]]);

  const ausgewaehlt = verlauf[wahl];
  const grau = verlauf.filter((v, i) => !v.p.gast && i !== wahl);
  const endY = y(ausgewaehlt.werte[ausgewaehlt.werte.length - 1]);

  // Zeiger: nächster Termin in x, nächste Linie in y
  function bewegen(e) {
    const r = svgRef.current.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    let k = 0;
    lay.x.forEach((x, i) => { if (Math.abs(x - px) < Math.abs(lay.x[k] - px)) k = i; });
    let best = null;
    verlauf.forEach((v, i) => {
      if (v.p.gast && i !== wahl) return;
      const d = Math.abs(y(v.werte[k]) - py);
      if (!best || d < best.d) best = { d, i };
    });
    setNah({ i: best.i, k });
    zeigen(e, { v: verlauf[best.i], t: zeiten[k], k });
  }

  return (
    <div className="buehne" ref={ref}>
      <select className="auswahl" value={wahl} onChange={e => setWahl(Number(e.target.value))}
        aria-label="Person wählen">
        {[['Spieler', false], ['Trainer', true]].map(([label, gast]) => (
          <optgroup key={label} label={label}>
            {alphabetisch.filter(i => personen[i].gast === gast).map(i => (
              <option key={i} value={i}>{personen[i].name}</option>
            ))}
          </optgroup>
        ))}
      </select>

      <svg ref={svgRef} width={breite} height={hoehe} role="img"
        aria-label={`Gesammelte Trainings über die Saison: alle Spieler hellgrau, ${ausgewaehlt.p.name} in Blau`}>
        <FerienBaender lay={lay} y0={OBEN - 6} y1={hoehe - UNTEN} iconY={OBEN + 16} klein={breite < 460} />
        {lay.regen.map(g => <Regen key={g.von} x={g.x} y={OBEN + 16} skala={Math.min(0.8, lay.spalte / 16)} />)}
        <Monatskopf monate={lay.monate} y={10} />
        <g className="achse">
          {y.ticks(5).map(t => (
            <g key={t}>
              <line x1={LINKS} x2={breite - 4} y1={y(t)} y2={y(t)} className={t === 0 ? 'boden' : 'raster'} />
              <text x={LINKS - 6} y={y(t)} dy="0.32em" textAnchor="end">{t}</text>
            </g>
          ))}
        </g>

        <g className={nah ? 'linien-grau linien-aktiv' : 'linien-grau'}>
          {grau.map(v => (
            <path key={v.p.name} d={pfad(v.werte)}
              className={nah && verlauf[nah.i] === v ? 'linie-grau linie-nah' : 'linie-grau'} />
          ))}
        </g>
        <path d={pfad(ausgewaehlt.werte)} className="verlauf-linie" />
        <circle cx={lay.ende} cy={endY} r={3.5} className="verlauf-punkt" />
        <g className="achse">
          <text x={lay.ende - 6} y={endY - 9} textAnchor="end" className="fett">
            {ausgewaehlt.p.name}: {ausgewaehlt.p.anzahl}
          </text>
        </g>

        {nah && (
          <g pointerEvents="none">
            <line x1={lay.x[nah.k]} x2={lay.x[nah.k]} y1={OBEN - 6} y2={hoehe - UNTEN} className="fuehrung" />
            <circle cx={lay.x[nah.k]} cy={y(verlauf[nah.i].werte[nah.k])} r={3.5} className="verlauf-punkt" />
          </g>
        )}
        <rect x={LINKS} y={OBEN - 6} width={breite - LINKS - 4} height={hoehe - OBEN - UNTEN + 6} fill="transparent"
          onMouseMove={bewegen} onMouseLeave={() => { setNah(null); weg(); }}
          onClick={() => nah && !verlauf[nah.i].p.gast && setWahl(nah.i)} style={{ cursor: 'pointer' }} />
      </svg>

      {tip && (
        <Tooltip x={tip.x} y={tip.y} containerBreite={tip.b} containerHoehe={tip.h}>
          <strong>{tip.inhalt.v.p.name}</strong>
          <span>{tip.inhalt.t.wochentag} {tip.inhalt.t.tag}</span>
          <span>{tip.inhalt.v.werte[tip.inhalt.k]} von {zeiten.slice(0, tip.inhalt.k + 1).filter(t => t.status === 'gespielt').length} Trainings bis dahin</span>
        </Tooltip>
      )}
    </div>
  );
}
