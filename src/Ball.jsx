import { useId } from 'react';

// Fussball: immer weiss, Fuenfeck in der Mitte, fuenf angeschnittene Fuenfecke am Rand, Naehte.
// innen = drinnen (Halle): dunkelblaue, dickere Umrandung. hohl = Trainer (gleicher Ball, aber blass).
const fuenfeck = (mx, my, rad, drehung) =>
  [0, 1, 2, 3, 4].map(i => {
    const w = ((drehung + 72 * i) * Math.PI) / 180;
    return `${(mx + rad * Math.cos(w)).toFixed(2)},${(my + rad * Math.sin(w)).toFixed(2)}`;
  }).join(' ');

// innen (Halle) wird nicht mehr durch eine andere Umrandung gezeigt, der Parameter bleibt für Aufrufer erhalten
export function Ball({ x, y, r, hohl = false, innen: _innen = false, verzoegerung = 0, ...rest }) {
  const innen = false;
  const id = useId();
  const mitte = 0.36 * r;     // Radius des mittleren Fuenfecks
  const rand = 0.4 * r;       // Radius der Randfuenfecke
  const abstand = 1.02 * r;   // Mittelpunkt der Randfuenfecke: knapp ausserhalb, vom Kreis angeschnitten
  const richtungen = [0, 1, 2, 3, 4].map(i => -90 + 72 * i);
  const umrandung = `ball-rand${innen ? ' ball-innen' : ''}`;
  return (
    <g transform={`translate(${x},${y})`} opacity={hohl ? 0.28 : undefined} {...rest}>
      <g className="ball-anim" style={{ animationDelay: `${verzoegerung}ms` }}>
        {r < 4.5 ? (
          // zu klein für ein Ballmuster (mobil): kleiner grauer Punkt
          <circle r={r} className="ball-punkt" />
        ) : (
          <>
            <clipPath id={id}><circle r={r} /></clipPath>
            <circle r={r} className="ball-flaeche" />
            <g clipPath={`url(#${id})`}>
              {richtungen.map(w => {
                const c = Math.cos((w * Math.PI) / 180);
                const s = Math.sin((w * Math.PI) / 180);
                return (
                  <g key={w}>
                    <line x1={c * mitte} y1={s * mitte} x2={c * (abstand - rand)} y2={s * (abstand - rand)}
                      className="ball-naht" />
                    <polygon points={fuenfeck(c * abstand, s * abstand, rand, w + 180)} className="ball-fleck" />
                  </g>
                );
              })}
              <polygon points={fuenfeck(0, 0, mitte, -90)} className="ball-fleck" />
            </g>
            <circle r={r - (innen ? 0.9 : 0)} className={umrandung} />
          </>
        )}
      </g>
    </g>
  );
}
