import { useEffect, useState } from 'react';

/**
 * Cycles through `values` every `interval` ms to demo an animation on its own.
 * As soon as the child picks a value, auto mode stops so they stay in control.
 */
export default function useAutoCycle(values, paused, interval = 3500) {
  const [value, setValue] = useState(values[0]);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || paused) return undefined;
    const t = setTimeout(() => {
      setValue((v) => values[(values.indexOf(v) + 1) % values.length]);
    }, interval);
    return () => clearTimeout(t);
  }, [value, auto, paused, values, interval]);

  const choose = (v) => {
    setAuto(false);
    setValue(v);
  };
  return [value, choose, auto];
}
