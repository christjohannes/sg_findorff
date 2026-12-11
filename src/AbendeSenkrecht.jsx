import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { Ball } from './Ball.jsx';
import { Tooltip } from './Tooltip.jsx';
import { Infektion, Regen } from './Symbole.jsx';
import { FerienBaender } from './Zeit.jsx';
import { useZeiger } from './hooks/useZeiger.js';
import { ANSTECKUNG, FERIEN } from './daten.js';
import { leiste, zeitLayout } from './zeit.js';
import { ortArt } from './ort.js';

const LUECKE = 16;   // Platz für die Zahl zwischen Spielern und Trainern

// Trainings: je Training ein Ballturm (senkrecht), links das erste, rechts das neueste Training.
// Spieler unten, darüber die Zahl, darüber die Trainer (blass). Ferien und Regen als freie, graue Spalten.
export function AbendeSenkrecht({ daten, breite, tooltipText }) {
  const { ref, tip, zeigen, weg } = useZeiger();
  const [aktiv, setAktiv] = useState(null);
  const zeiten = useMemo(() => leiste(daten.termine, FERIEN), [daten]);
  const lay = zeitLayout(zeiten, 4, breite - 8);
  const r = Math.max(2.5, Math.min(6, lay.spalte / 2 - 1.5));
  const schritt = 2 * r + 1.5;
  const hoechste = d3.max(zeiten, t => t.spieler + t.gaeste);
  const grund = hoechste * schritt + 24 + LUECKE;
  const hoehe = grund + 64;
  const schmal = breite < 460;

  return (
    <div className="buehne" ref={ref}>
      <svg width={breite} height={hoehe} role="img"
        aria-label="Teilnehmende je Training als Ballturm, Ferien und ausgefallene Trainings als freie Spalten">
        <FerienBaender lay={lay} y0={0} y1={hoehe} iconY={grund - 26} iconSkala={schmal ? 0.65 : 0.8} />
        {lay.regen.map(g => <Regen key={g.von} x={g.x} y={grund - 26} skala={schmal ? 0.8 : 0.85} />)}
        <line x1={0} x2={breite} y1={grund} y2={grund} className="boden" />
        {zeiten.map((t, k) => {
          const cx = lay.x[k];
          const dimm = aktiv !== null && aktiv !== k;
          return (
            <g key={t.datum + t.id} className={dimm ? 'gedimmt' : ''}
              onMouseMove={e => { setAktiv(k); zeigen(e, t); }}
              onMouseLeave={() => { setAktiv(null); weg(); }}
              onClick={e => { setAktiv(k); zeigen(e, t); }}>
              <rect x={cx - lay.spalte / 2} y={0} width={lay.spalte} height={hoehe} className="spalte-flaeche" />
              {t.status === 'gespielt' && (
                <>
                  {d3.range(t.spieler).map(i => (
                    <Ball key={'s' + i} x={cx} y={grund - r - 1 - i * schritt} r={r}
                      verzoegerung={k * 30 + i * 14} />
                  ))}
                  {d3.range(t.gaeste).map(i => (
                    <Ball key={'g' + i} x={cx} y={grund - r - 1 - (t.spieler + i) * schritt - LUECKE} r={r} hohl
                      verzoegerung={k * 30 + (t.spieler + i) * 14} />
                  ))}
                  <g className="achse">
                    <text x={cx} y={grund - t.spieler * schritt - 4} textAnchor="middle" className="fett">{t.spieler}</text>
                  </g>
                  {ANSTECKUNG.includes(t.datum) && (
                    <Infektion x={cx} y={grund - (t.spieler + t.gaeste) * schritt - LUECKE - 12} skala={schmal ? 0.5 : 0.85} />
                  )}
                </>
              )}
              <g className="achse">
                <text transform={`translate(${cx + 4},${grund + 8}) rotate(-90)`} textAnchor="end">
                  {t.wochentag} {t.tag}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
      {tip && (
        <Tooltip x={tip.x} y={tip.y} containerBreite={tip.b} containerHoehe={tip.h}>
          {tooltipText(tip.inhalt)}
        </Tooltip>
      )}
    </div>
  );
}
