import { Link } from 'react-router-dom';
import SectionHead from './SectionHead.jsx';
import MoveRow from './MoveRow.jsx';
import Plate from './ui/Plate.jsx';
import Display from './ui/Display.jsx';
import Button from './ui/Button.jsx';
import HazardPanel from './ui/HazardPanel.jsx';
import { ArrowRightIcon } from './icons.jsx';
import { getChanges } from '../lib/api.js';
import { movesFor } from '../lib/deals.js';
import { formatDate } from '../lib/format.js';
import { daysBefore } from '../lib/history.js';
import { useLoad } from '../lib/useLoad.js';

const SHOWN = 4;

/**
 * Home's "PRICE DROPS" section: the four biggest 7-day drops, or a plain
 * "not enough days yet" plate until there's a week of history.
 * @param {{ catalog: import('../lib/api.js').Catalog }} props
 */
export default function DropsTeaser({ catalog }) {
  const { data: changes } = useLoad(getChanges, 'changes');
  const week = changes?.ranges['7'] ?? null;
  const drops = week ? movesFor(week.down, catalog).slice(0, SHOWN) : [];
  const firstDate = changes?.firstDate ?? catalog.checkedAt.slice(0, 10);

  return (
    <section aria-labelledby="drops-t">
      <SectionHead
        id="drops-t"
        title="Price drops"
        action={
          <Button as={Link} variant="plate" to="/deals">
            {week ? 'All drops and rises' : 'About price drops'}
            <ArrowRightIcon />
          </Button>
        }
      >
        {week && `Lowest in-stock price today vs ${formatDate(week.since)}, biggest drop first.`}
      </SectionHead>

      {drops.length > 0 ? (
        <div className="border-t-2 border-ink">
          {drops.map((m) => (
            <MoveRow key={m.productId} move={m} />
          ))}
        </div>
      ) : (
        <Plate className="flex min-h-[200px] overflow-hidden">
          <div className="flex flex-1 flex-col justify-center gap-3 px-[30px] py-8 max-sm:px-5">
            <Display as="h3" className="text-[clamp(36px,4vw,52px)]">
              {week ? 'Walang bumaba. Nothing went down.' : 'Wala pa. Not enough days yet.'}
            </Display>
            <p className="m-0 max-w-[60ch]">
              {week
                ? `No part's lowest price beats its lowest from ${formatDate(week.since)}.`
                : `A drop means today's lowest price beats the lowest from 7 days ago. The first check was ${formatDate(firstDate)}, so the first drops show up on ${formatDate(daysBefore(firstDate, -7))}.`}
            </p>
          </div>
          <HazardPanel className="max-sm:w-8" />
        </Plate>
      )}
    </section>
  );
}
