import { ANSTECKUNG } from './daten.js';
import { ortArt } from './ort.js';
import { AbendeSenkrecht } from './AbendeSenkrecht.jsx';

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

// Trainings: auf allen Bildschirmen die senkrechte Darstellung (Ballturm je Training, von links nach rechts).
// Die waagerechte Fassung (neuestes Training oben) steht in der Git-Historie, Commit f1098ce.
export function Abende(props) {
  return <AbendeSenkrecht {...props} tooltipText={tooltipText} />;
}
