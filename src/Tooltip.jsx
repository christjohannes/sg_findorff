import { useLayoutEffect, useRef, useState } from 'react';

// Tooltip mit kleinem Pfeil, der auf den Zeiger zeigt (Optik: .tooltip in eigene.css).
// Herkunft: Demografie Autobahn, Breite nach Inhalt aus Sonnenstunden.
//
// Verwendung: im position:relative-Container der Grafik rendern, x/y relativ zu diesem
// Container (z. B. clientX - getBoundingClientRect().left). Unter dem Zeiger mit Pfeil oben;
// passt er unten nicht mehr hin, kommt er darüber mit Pfeil unten. An den Rändern wird
// er eingerückt, der Pfeil bleibt auf den Zeiger ausgerichtet.
//
// Breite: so schmal wie der Inhalt (max-content), höchstens `breite` (Skill grafik-bauteile).
//
// Fläche, Rahmen und Pfeil sind EINE SVG-Form (Pfad aus abgerundetem Kasten und Pfeil): So hat
// der Pfeil dieselbe Deckkraft wie der Rest und der Rahmen läuft ohne Naht um ihn herum. Mit zwei
// CSS-Dreiecken (Rahmen + Fläche) schien bei der durchscheinenden Fläche das Rahmen-Dreieck durch,
// der Pfeil wirkte dunkler (Hinweis Christ 25.11.2026).

const ABSTAND = 10;     // Pfeilspitze bis Zeiger in px
const PFEIL_RAND = 14;  // Mindestabstand des Pfeils von den Ecken
const PFEIL = 7;        // Höhe des Pfeils (halbe Breite an der Basis)
const RADIUS = 4;       // wie --radius-m

// Umriss: Kasten w × h mit Pfeil bei px, oben oder unten; 0,5 px eingerückt für scharfe 1-px-Linien
function umriss(w, h, px, pfeilOben) {
  const r = RADIUS;
  const L = 0.5;
  const R = w - 0.5;
  const T = (pfeilOben ? PFEIL : 0) + 0.5;
  const B = (pfeilOben ? PFEIL : 0) + h - 0.5;
  const oben = pfeilOben ? `L${px - PFEIL},${T}L${px},${T - PFEIL}L${px + PFEIL},${T}` : '';
  const unten = pfeilOben ? '' : `L${px + PFEIL},${B}L${px},${B + PFEIL}L${px - PFEIL},${B}`;
  return `M${L + r},${T}${oben}L${R - r},${T}A${r},${r} 0 0 1 ${R},${T + r}L${R},${B - r}`
    + `A${r},${r} 0 0 1 ${R - r},${B}${unten}L${L + r},${B}A${r},${r} 0 0 1 ${L},${B - r}`
    + `L${L},${T + r}A${r},${r} 0 0 1 ${L + r},${T}Z`;
}

export function Tooltip({ x, y, containerBreite, containerHoehe, breite = 240, hoehe = 90, children }) {
  const ref = useRef(null);
  const [mass, setMass] = useState(null);   // gemessene { w, h }
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    setMass(m => (m && m.w === w && m.h === h ? m : { w, h }));
  });
  const b = mass?.w ?? breite;
  const h = mass?.h ?? hoehe;

  const links = Math.max(0, Math.min(x - b / 2, containerBreite - b));
  const pfeilX = Math.max(PFEIL_RAND, Math.min(x - links, b - PFEIL_RAND));
  const oben = y + ABSTAND + h > containerHoehe;
  return (
    <div
      ref={ref}
      className={`tooltip ${oben ? 'tooltip--oben' : 'tooltip--unten'}`}
      style={{
        left: links,
        top: oben ? y - ABSTAND : y + ABSTAND,
        width: 'max-content',
        maxWidth: Math.min(breite, containerBreite),
      }}
    >
      {mass && (
        <svg className="tooltip-form" width={mass.w} height={mass.h + PFEIL} aria-hidden="true"
          style={{ top: oben ? 0 : -PFEIL }}>
          <path d={umriss(mass.w, mass.h, pfeilX, !oben)} />
        </svg>
      )}
      {children}
    </div>
  );
}
