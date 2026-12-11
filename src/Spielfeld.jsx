import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { Ball } from './Ball.jsx';
import { Tooltip } from './Tooltip.jsx';
import { useZeiger } from './hooks/useZeiger.js';

const TOR = 24;          // Tiefe des Tors rechts
const ZEILE_NAME = 14;   // Platz für den Namen unter dem Ball

// Fußballfeld als Zahlenstrahl: je mehr Trainings, desto näher am rechten Tor.
// Jeder Spieler ist ein Ball mit seinem Namen darunter. Die x-Position ist der Messwert und bleibt
// exakt, nur in y werden die Blöcke verschoben, bis sich keine zwei berühren.
export function Spielfeld({ daten, breite }) {
  const { ref, tip, zeigen, weg } = useZeiger();
  const [aktiv, setAktiv] = useState(null);
  const max = daten.termine.filter(t => t.status === 'gespielt').length;
  const schmal = breite < 460;
  const r = schmal ? 7 : 9;
  const x0 = 4;
  const x1 = breite - TOR - 4;
  const bahn = (x1 - x0) / max;
  const xs = a => x0 + r + 1 + (a / max) * (x1 - x0 - 2 * r - 2);
  const spieler = daten.spieler.filter(s => !s.gast);
  const BLOCK = 2 * r + ZEILE_NAME;

  const { bälle, hoehe } = useMemo(() => {
    // auf schmalen Bildschirmen nur Vornamen, außer bei gleichen Vornamen
    const gleich = n => spieler.filter(s => s.vorname === n).length > 1;
    const anzeige = s => (schmal && !gleich(s.vorname) ? s.vorname : s.name);
    const platziert = [];
    [...spieler].sort((a, b) => b.anzahl - a.anzahl || a.name.localeCompare(b.name)).forEach(s => {
      const text = anzeige(s);
      const w = Math.max(2 * r, text.length * 6.5 + 4);
      const cx = xs(s.anzahl);
      // Name mittig unter dem Ball, an den Rändern bündig, damit er im Feld bleibt
      let anker = 'middle', tx = cx, von = cx - w / 2, bis = cx + w / 2;
      if (von < x0) { anker = 'start'; tx = cx - r; von = tx; bis = tx + w; }
      else if (bis > x1) { anker = 'end'; tx = cx + r; bis = tx; von = tx - w; }
      let oben = 0;
      for (let v = 0; v < 600; v++) {
        oben = (v % 2 ? 1 : -1) * Math.ceil(v / 2) * 2;   // 0, 2, -2, 4, -4 … von der Mitte nach außen
        const frei = platziert.every(p => p.bis <= von || p.von >= bis
          || p.oben + BLOCK + 2 <= oben || oben + BLOCK + 2 <= p.oben);
        if (frei) break;
      }
      platziert.push({ s, text, cx, tx, anker, von, bis, oben });
    });
    const min = Math.min(...platziert.map(p => p.oben));
    const hoch = Math.max(...platziert.map(p => p.oben + BLOCK)) - min;
    const hoehe = Math.round(Math.max(260, Math.min(breite * 0.52, 380), hoch + 24));
    const versatz = (hoehe - hoch) / 2 - min;
    return { hoehe, bälle: platziert.map(p => ({ ...p, cy: p.oben + versatz + r })) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [daten, breite]);

  const nah = [...spieler].sort((a, b) => b.anzahl - a.anzahl);
  const spitze = nah.filter(s => s.anzahl === nah[0].anzahl).map(s => s.name);
  const mitte = (x0 + x1) / 2;
  const kasten = Math.min(70, bahn * 1.9);
  const ticks = d3.range(0, max + 1, 4);

  return (
    <div className="buehne" ref={ref}>
      <svg width={breite} height={hoehe + 26} role="img"
        aria-label="Spielfeld: je mehr Trainings ein Spieler besucht hat, desto näher steht sein Ball am rechten Tor">
        {/* Rasenstreifen: je zwei Trainings ein Streifen */}
        {d3.range(0, max, 2).map(k => (
          <rect key={k} x={x0 + k * bahn} y={0} width={Math.min(2, max - k) * bahn} height={hoehe}
            className={(k / 2) % 2 ? 'rasen-b' : 'rasen-a'} />
        ))}
        <g className="linien">
          <rect x={x0} y={1} width={x1 - x0} height={hoehe - 2} />
          <line x1={mitte} x2={mitte} y1={1} y2={hoehe - 1} />
          <circle cx={mitte} cy={hoehe / 2} r={Math.min(34, hoehe * 0.14)} />
          <rect x={x0} y={hoehe / 2 - hoehe * 0.28} width={kasten} height={hoehe * 0.56} />
          <rect x={x1 - kasten} y={hoehe / 2 - hoehe * 0.28} width={kasten} height={hoehe * 0.56} />
          <rect x={x1 - kasten * 0.45} y={hoehe / 2 - hoehe * 0.13} width={kasten * 0.45} height={hoehe * 0.26} />
        </g>
        {/* Tor mit Netz */}
        <rect x={x1} y={hoehe / 2 - hoehe * 0.09} width={TOR} height={hoehe * 0.18} className="netz" />
        {d3.range(1, 6).map(k => (
          <line key={k} x1={x1} x2={x1 + TOR} y1={hoehe / 2 - hoehe * 0.09 + k * hoehe * 0.03}
            y2={hoehe / 2 - hoehe * 0.09 + k * hoehe * 0.03} className="netz-linie" />
        ))}
        {bälle.map((k, i) => (
          <g key={k.s.name}
            className={aktiv && aktiv !== k.s.name ? 'gedimmt' : ''}
            onMouseMove={e => { setAktiv(k.s.name); zeigen(e, k.s); }}
            onMouseLeave={() => { setAktiv(null); weg(); }}>
            <Ball x={k.cx} y={k.cy} r={r} verzoegerung={i * 35} />
            <text x={k.tx} y={k.cy + r + 12} textAnchor={k.anker} className="feld-name">{k.text}</text>
          </g>
        ))}
        {/* Achse: Anzahl Trainings */}
        <g className="achse">
          {ticks.map(t => (
            <text key={t} x={xs(t)} y={hoehe + 18} textAnchor="middle">{t}</text>
          ))}
        </g>
      </svg>
      <p className="feld-notiz">
        Am nächsten am Tor: {spitze.join(' und ')} mit {nah[0].anzahl} von {max} Trainings.
        {' '}Am Anstoßpunkt links: {spieler.filter(s => s.anzahl === 0).length} noch ohne Training.
      </p>
      {tip && (
        <Tooltip x={tip.x} y={tip.y} containerBreite={tip.b} containerHoehe={tip.h}>
          <strong>{tip.inhalt.name}</strong>
          <span>{tip.inhalt.anzahl} von {max} Trainings</span>
        </Tooltip>
      )}
    </div>
  );
}
