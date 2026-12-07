import { Link } from 'react-router-dom';
import Wrap from '../components/ui/Wrap.jsx';
import Plate from '../components/ui/Plate.jsx';
import Display from '../components/ui/Display.jsx';
import Button from '../components/ui/Button.jsx';
import HazardPanel from '../components/ui/HazardPanel.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';

/** @param {{ what?: 'page'|'part' }} props */
export default function NotFound({ what = 'page' }) {
  usePageTitle(what === 'part' ? 'Part not found' : 'Page not found');
  return (
    <Wrap className="py-16">
      <Plate className="flex min-h-[260px] overflow-hidden">
        <div className="flex flex-1 flex-col gap-3.5 px-8 py-9">
          <Display as="h1" quoted className="text-[clamp(48px,6vw,72px)]">
            Not on the rack
          </Display>
          <p className="m-0 max-w-[52ch]">
            {what === 'part'
              ? "Partdex doesn't track a part with that ID. It may have been renamed when the shops' listings changed."
              : "There's no page at this address."}{' '}
            Search for it instead.
          </p>
          <Button as={Link} variant="plate" className="mt-2 self-start" to="/search">
            Search parts
          </Button>
        </div>
        <HazardPanel />
      </Plate>
    </Wrap>
  );
}
