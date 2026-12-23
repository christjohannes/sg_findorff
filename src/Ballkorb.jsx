import { useMemo, useState } from 'react';
import { Ball } from './Ball.jsx';
import { Tooltip } from './Tooltip.jsx';
import { Infektion, Regen } from './Symbole.jsx';
import { FerienBaender, Monatskopf } from './Zeit.jsx';
import { useZeiger } from './hooks/useZeiger.js';
import { ANSTECKUNG, FERIEN } from './daten.js';
import { dabei, leiste, zeitLayout } from './zeit.js';
import { ortArt } from './ort.js';

const ZAHL = 26;
const ZEILE = 22;
const KOPF = 40;

// Ranking: je Person eine Reihe. Ball = beim Training dabei, kleiner Punkt = gefehlt.
// Ferien und ausgefallene Trainings bleiben als freie Plätze stehen.
export function Ballkorb({ daten, breite }) {
  const { ref, tip, zeigen, weg } = useZeiger();
  const [aktiv, setAktiv] = useState(null);
  const zeiten = useMemo(() => leiste(daten.termine, FERIEN), [daten]);
  const n = zeiten.filter(t => t.status === 'gespielt').length;
  const schmal = breite < 460;
  const namen = schmal ? 84 : 96;
  const lay = zeitLayout(zeiten, namen, breite - namen - ZAHL - 8);
  const r = Math.min(9, lay.spalte / 2 - 1.5);

  const reihen = [...daten.spieler.map(s => ({ s, typ: 'person' }))];
  reihen.splice(reihen.findIndex(z => z.s.gast), 0, { typ: 'trenner' });
  let y = KOPF;
  const zeilen = reihen.map((z, i) => {
    const pos = y;
    y += z.typ === 'trenner' ? 30 : ZEILE;
    return { ...z, y: pos, i };
  });
  const hoehe = y + 4;

  return (
    <div className="buehne" ref={ref}>
      <svg width={breite} height={hoehe} role="img"
        aria-label={`Anwesenheit jedes Spielers und Trainers bei ${n} Trainings, sortiert nach Häufigkeit`}>
        <FerienBaender lay={lay} y0={KOPF - 4} y1={hoehe} iconY={KOPF + 12} klein={schmal} />
        <Monatskopf monate={lay.monate} y={10} />
        {lay.regen.map(g => <Regen key={g.von} x={g.x} y={KOPF + 12} skala={Math.min(0.8, lay.spalte / 16)} />)}
        {zeiten.map((t, k) => ANSTECKUNG.includes(t.datum) && <Infektion key={'v' + t.datum} x={lay.x[k]} y={KOPF - 14} skala={schmal ? 0.6 : 1} />)}
        {zeilen.map(z => {
          if (z.typ === 'trenner') {
            return <g key="trenner" className="achse"><text x={0} y={z.y + 20} className="fett">Trainer</text></g>;
          }
          const { s } = z;
          const cy = z.y + ZEILE / 2;
          const dimm = aktiv !== null && aktiv !== s.name + s.gast;
          return (
            <g key={s.name + s.gast} className={`reihe${dimm ? ' gedimmt' : ''}`}
              onMouseMove={e => { setAktiv(s.name + s.gast); zeigen(e, s); }}
              onMouseLeave={() => { setAktiv(null); weg(); }}>
              <rect x={0} y={z.y} width={breite} height={ZEILE} className="reihe-flaeche" />
              <g className="achse">
                <text x={0} y={cy} dy="0.32em" opacity={s.gast ? 0.4 : undefined}>{s.name}</text>
                <text x={lay.ende + 6} y={cy} dy="0.32em" className="fett" opacity={s.gast ? 0.4 : undefined}>{s.anzahl}</text>
              </g>
              {zeiten.map((t, k) => {
                if (t.status !== 'gespielt') return null;
                return dabei(s, t)
                  ? <Ball key={t.id} x={lay.x[k]} y={cy} r={r} hohl={s.gast} innen={ortArt(t) === 'drinnen'}
                      verzoegerung={z.i * 25 + k * 30} />
                  : <circle key={t.id} cx={lay.x[k]} cy={cy} r={1.8} className="ball-leer" />;
              })}
            </g>
          );
        })}
      </svg>
      {tip && (
        <Tooltip x={tip.x} y={tip.y} containerBreite={tip.b} containerHoehe={tip.h}>
          <strong>{tip.inhalt.name}{tip.inhalt.gast ? ' (Trainer)' : ''}</strong>
          <span>{tip.inhalt.anzahl} von {n} Trainings</span>
        </Tooltip>
      )}
    </div>
  );
}
