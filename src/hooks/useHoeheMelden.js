import { useEffect, useRef } from 'react';

// Portierung der kanonischen iframe-resize.js (Skill iframe-einbetten) nach React: meldet die
// eigene Inhaltshoehe per postMessage (Format rnd-widget-resize) an die Elternseite. Bewusst
// OHNE documentElement.scrollHeight (im iFrame nie kleiner als die aktuelle iFrame-Hoehe,
// verhindert Schrumpfen) und mit Change-Detection gegen Huepfen.
export function useHoeheMelden(widgetId, deps = []) {
  const letzteHoehe = useRef(0);
  const geplant = useRef(false);

  useEffect(() => {
    function sendeHoehe() {
      geplant.current = false;
      const hoehe = Math.ceil(Math.max(
        document.body.scrollHeight,
        document.body.getBoundingClientRect().height
      ));
      if (hoehe === letzteHoehe.current && Math.abs(window.innerHeight - hoehe) <= 1) return;
      letzteHoehe.current = hoehe;
      window.parent.postMessage({ type: 'rnd-widget-resize', id: widgetId, height: hoehe }, '*');
    }
    function planeMessung() {
      if (geplant.current) return;
      geplant.current = true;
      window.requestAnimationFrame(sendeHoehe);
    }

    planeMessung();
    window.addEventListener('load', planeMessung);
    window.addEventListener('resize', planeMessung);

    let observer;
    if (window.ResizeObserver) {
      observer = new ResizeObserver(planeMessung);
      observer.observe(document.documentElement);
    }

    return () => {
      window.removeEventListener('load', planeMessung);
      window.removeEventListener('resize', planeMessung);
      if (observer) observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
