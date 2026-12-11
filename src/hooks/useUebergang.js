import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

// Weicher Uebergang einer Zahlenliste (Balken, Mediane, Einwohner): bei jeder Aenderung des
// Inhalts vom gerade angezeigten Stand aus zum neuen Ziel. Laeuft schon ein Uebergang (schnelles
// Ziehen ueber die Karte), startet der naechste dort, wo der alte gerade ist.
export function useUebergang(ziel, dauer = 450) {
  const [wert, setWert] = useState(ziel);
  const aktuell = useRef(ziel);
  const schluessel = ziel.join(',');

  useEffect(() => {
    const start = aktuell.current;
    if (start.length !== ziel.length) {
      aktuell.current = ziel;
      setWert(ziel);
      return undefined;
    }
    const timer = d3.timer(vergangen => {
      const t = Math.min(1, vergangen / dauer);
      const e = d3.easeCubicOut(t);
      const v = start.map((a, i) => a + (ziel[i] - a) * e);
      aktuell.current = v;
      setWert(v);
      if (t === 1) timer.stop();
    });
    return () => timer.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel, dauer]);

  return wert;
}
