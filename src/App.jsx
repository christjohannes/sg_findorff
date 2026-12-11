import { useEffect, useMemo, useState } from 'react';
import * as d3 from 'd3';
import { useElementSize } from './hooks/useElementSize.js';
import { useHoeheMelden } from './hooks/useHoeheMelden.js';
import { WIDGET_ID, TEXTE, ANSICHTEN } from './daten.js';
import { kurzDatum } from './format.js';
import { Ballkorb } from './Ballkorb.jsx';
import { Spielfeld } from './Spielfeld.jsx';
import { Abende } from './Abende.jsx';
import { Spieler } from './Spieler.jsx';

const ANSICHT = { ball: Ballkorb, feld: Spielfeld, abende: Abende, spieler: Spieler };

export default function App() {
  const [daten, setDaten] = useState(null);
  const [fehler, setFehler] = useState(null);
  const [ansicht, setAnsicht] = useState(ANSICHTEN[0].id);
  const [ref, { width }] = useElementSize();
  useHoeheMelden(WIDGET_ID, [daten, width, ansicht]);

  useEffect(() => {
    d3.json('./data/daten.json')
      .then(setDaten)
      .catch(() => setFehler('Die Daten konnten nicht geladen werden.'));
  }, []);

  const kenn = useMemo(() => {
    if (!daten) return null;
    const gespielt = daten.termine.filter(t => t.status === 'gespielt');
    return {
      n: gespielt.length,
      von: kurzDatum(daten.von),
      bis: kurzDatum(daten.stand, true),
    };
  }, [daten]);

  const Grafik = ANSICHT[ansicht];

  return (
    <div className="widget" ref={ref}>
      <div className="widget-header">
        <h1 className="widget-titel" data-titel>{TEXTE.titel}</h1>
      </div>
      <div className="umschalter" role="group" aria-label="Ansicht wählen">
        {ANSICHTEN.map(a => (
          <button key={a.id} type="button" aria-pressed={a.id === ansicht}
            className={`btn-sekundär umschalter-knopf${a.id === ansicht ? ' aktiv' : ''}`}
            onClick={() => setAnsicht(a.id)}>
            {a.knopf}
          </button>
        ))}
      </div>
      {fehler ? (
        <p className="lade-hinweis">{fehler}</p>
      ) : !daten ? (
        <p className="lade-hinweis">Daten werden geladen …</p>
      ) : (
        width > 0 && <Grafik key={ansicht} daten={daten} breite={width} />
      )}
      <p className="widget-footer">
        Grafik: {TEXTE.grafik}/RND · Hinweis: {TEXTE.hinweis} · Quelle: {TEXTE.quelle}
      </p>
    </div>
  );
}
