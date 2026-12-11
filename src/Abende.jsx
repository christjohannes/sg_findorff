import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { Ball } from './Ball.jsx';
import { Tooltip } from './Tooltip.jsx';
import { Herbst, Infektion, Regen } from './Symbole.jsx';
import { useZeiger } from './hooks/useZeiger.js';
import { ANSTECKUNG, FERIEN } from './daten.js';
import { leiste } from './zeit.js';
import { ortArt } from './ort.js';
import { AbendeSenkrecht } from './AbendeSenkrecht.jsx';

const LINKS = 76;    // Platz für das Datum
const LUECKE = 22;   // Platz für die Zahl zwischen Spielern und Trainern

// Inhalt des Tooltips, für beide Anordnungen gleich
const tooltipText = t => (
  <>
            <strong>{t.wochentag} {t.tag}</strong>
            {t.status === 'Regen' && <span>Ausgefallen wegen Regen</span>}
            {t.status === 'Ferien' && <span>{t.hinweis}, kein Training</span>}
            {t.status === 'gespielt' && (
              <>
                {t.art !== 'unbekannt' && <span>{ortArt(t) === 'drinnen' ? 'Drinnen (Halle)' : 'Draußen'}</span>}
                <span>{t.spieler} Spieler, {t.gaeste} Trainer</span>
                {t.hinweis && <span>Hinweis: {t.hinweis}</span>}
                {ANSTECKUNG.includes(t.datum) && <span>Ansteckungsgefahr: einige Kinder durften nicht kommen</span>}
              </>
            )}
  </>
);

// Je Training eine waagerechte Reihe Bälle: Spieler links, dann die Zahl, dann die Trainer (blass).
// Das neueste Training steht oben, das erste unten. Ferien und ausgefallene Trainings: freie, graue Reihen.
function AbendeWaagerecht({ daten, breite }) {
  const { ref, tip, zeigen, weg } = useZeiger();
  const [aktiv, setAktiv] = useState(null);
  // neueste zuerst
  const zeiten = useMemo(() => leiste(daten.termine, FERIEN).reverse(), [daten]);
  const hoechste = d3.max(zeiten, t => t.spieler + t.gaeste);
  const innen = breite - LINKS - 24;
  const r = Math.max(2.5, Math.min(8, ((innen - LUECKE) / hoechste - 1.5) / 2));
  const schritt = 2 * r + 1.5;
  const zeile = Math.max(18, 2 * r + 5);
  const hoehe = zeiten.length * zeile + 4;
  const schmal = breite < 460;   // mobil: Symbole kleiner, Drachen so groß wie die Wolke

  // zusammenhängende Ferien- bzw. Regenreihen als eine Fläche
  const gruppen = [];
  zeiten.forEach((t, i) => {
    if (t.status !== 'Ferien' && t.status !== 'Regen') return;
    const g = gruppen[gruppen.length - 1];
    if (g && g.status === t.status && g.bis === i - 1) g.bis = i;
    else gruppen.push({ status: t.status, von: i, bis: i });
  });

  return (
    <div className="buehne" ref={ref}>
      <svg width={breite} height={hoehe} role="img"
        aria-label="Teilnehmende je Training als Reihe Bälle, das neueste Training oben, Ferien und ausgefallene Trainings als freie Reihen">
        <g className="frei">
          {gruppen.map(g => (
            <rect key={g.von} x={0} y={g.von * zeile + 1} width={breite} height={(g.bis - g.von + 1) * zeile} />
          ))}
        </g>
        {gruppen.map(g => {
          const cy = ((g.von + g.bis + 1) / 2) * zeile + 1;
          return g.status === 'Ferien'
            ? <Herbst key={'i' + g.von} x={LINKS + 24} y={cy} skala={0.5} />
            : <Regen key={'i' + g.von} x={LINKS + 24} y={cy - 2} skala={schmal ? 0.8 : 0.85} />;
        })}
        {zeiten.map((t, k) => {
          const cy = k * zeile + zeile / 2 + 1;
          const dimm = aktiv !== null && aktiv !== k;
          const endeSpieler = LINKS + t.spieler * schritt;
          return (
            <g key={t.datum + t.id} className={dimm ? 'gedimmt' : ''}
              onMouseMove={e => { setAktiv(k); zeigen(e, t); }}
              onMouseLeave={() => { setAktiv(null); weg(); }}>
              <rect x={0} y={k * zeile + 1} width={breite} height={zeile} className="spalte-flaeche" />
              <g className="achse">
                <text x={0} y={cy} dy="0.32em">{t.wochentag} {t.tag}</text>
              </g>
              {t.status === 'gespielt' && (
                <>
                  {d3.range(t.spieler).map(i => (
                    <Ball key={'s' + i} x={LINKS + i * schritt + schritt / 2} y={cy} r={r}
                      verzoegerung={(zeiten.length - k) * 25 + i * 8} />
                  ))}
                  <g className="achse">
                    <text x={endeSpieler + 3} y={cy} dy="0.32em" className="fett">{t.spieler}</text>
                  </g>
                  {d3.range(t.gaeste).map(i => (
                    <Ball key={'g' + i} x={endeSpieler + LUECKE + i * schritt + schritt / 2} y={cy} r={r} hohl
                      verzoegerung={(zeiten.length - k) * 25 + (t.spieler + i) * 8} />
                  ))}
                  {ANSTECKUNG.includes(t.datum) && (
                    <Infektion x={endeSpieler + LUECKE + t.gaeste * schritt + (schmal ? 9 : 14)} y={cy} skala={schmal ? 0.5 : 0.85} />
                  )}
                </>
              )}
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

// Mobil (schmal): wie vorher senkrecht, Ballturm je Training; sonst waagerechte Reihen
export function Abende(props) {
  return props.breite < 460
    ? <AbendeSenkrecht {...props} tooltipText={tooltipText} />
    : <AbendeWaagerecht {...props} />;
}
