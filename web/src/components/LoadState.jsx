import Wrap from './ui/Wrap.jsx';
import Plate from './ui/Plate.jsx';
import Display from './ui/Display.jsx';
import Label from './ui/Label.jsx';
import Button from './ui/Button.jsx';
import HazardPanel from './ui/HazardPanel.jsx';

/**
 * What a page shows before the catalog arrives, or if it can't load.
 * @param {{ error: Error|null, retry: () => void }} props
 */
export default function LoadState({ error, retry }) {
  if (!error) {
    return (
      <Wrap className="py-24" role="status">
        <Label as="p" className="m-0 text-ink-muted">
          Loading prices…
        </Label>
      </Wrap>
    );
  }
  return (
    <Wrap className="py-16">
      <Plate className="flex min-h-[220px] overflow-hidden">
        <div className="flex flex-1 flex-col gap-3.5 px-8 py-9">
          <Display as="h1" quoted className="text-5xl">
            Prices didn't load
          </Display>
          <p className="m-0 max-w-[52ch]">
            {error.message} Check your connection and try again. Nothing is wrong with the shops; the price file just
            didn't arrive.
          </p>
          <Button type="button" variant="plate" className="mt-2 self-start" onClick={retry}>
            Try again
          </Button>
        </div>
        <HazardPanel />
      </Plate>
    </Wrap>
  );
}
