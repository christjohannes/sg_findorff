import { useCallback, useRef, useState } from 'react';

// Tooltip-Position relativ zur Buehne (Container mit position: relative)
export function useZeiger() {
  const ref = useRef(null);
  const [tip, setTip] = useState(null);
  const zeigen = useCallback((e, inhalt) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setTip({ x: e.clientX - r.left, y: e.clientY - r.top, b: r.width, h: r.height, inhalt });
  }, []);
  const weg = useCallback(() => setTip(null), []);
  return { ref, tip, zeigen, weg };
}
