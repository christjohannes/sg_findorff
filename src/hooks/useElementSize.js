import { useCallback, useEffect, useState } from 'react';

// Callback-Ref statt useRef: die Buehne kann bedingt gerendert werden (z. B. erst nach dem
// Laden der Daten) - ein plaines useRef aendert seine Identitaet dabei nie, ein daran
// gehaengtes useEffect(() => ..., [ref]) liefe deshalb nur einmal (mit ref.current === null)
// und nie wieder. Der Callback-Ref loest bei jedem tatsaechlichen Mount/Unmount aus.
export function useElementSize() {
  const [node, setNode] = useState(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const ref = useCallback(el => setNode(el), []);

  useEffect(() => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return [ref, size];
}
