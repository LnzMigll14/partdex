import { useEffect, useState } from 'react';
import Label from './ui/Label.jsx';
import Quoted from './ui/Quoted.jsx';
import SegmentedControl from './ui/SegmentedControl.jsx';

const KEY = 'partdex-lights';
const OPTIONS = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
];

/** "LIGHTS" with an "ON" / "OFF" segment. Sets data-lights on <html> and remembers it. */
export default function LightsToggle() {
  const [lights, setLights] = useState(() => document.documentElement.dataset.lights ?? 'on');

  useEffect(() => {
    const root = document.documentElement;
    if (lights === 'off') root.dataset.lights = 'off';
    else delete root.dataset.lights;
    try {
      localStorage.setItem(KEY, lights);
    } catch {
      // Private mode: the setting just won't stick.
    }
  }, [lights]);

  return (
    <div role="group" aria-label="Lights" className="flex items-center gap-2.5 max-sm:gap-1">
      <Label aria-hidden="true">
        <Quoted>Lights</Quoted>
      </Label>
      <SegmentedControl
        options={OPTIONS}
        value={lights}
        onChange={setLights}
        buttonClassName="max-sm:min-w-[44px] max-sm:px-2"
      />
    </div>
  );
}
