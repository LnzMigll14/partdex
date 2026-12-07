import { NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import LightsToggle from './LightsToggle.jsx';
import Wrap from './ui/Wrap.jsx';
import Quoted from './ui/Quoted.jsx';

const LINKS = [
  { to: '/search', label: 'Search' },
  { to: '/deals', label: 'Deals' },
  { to: '/shops', label: 'Shops' },
];

export default function Header() {
  return (
    <header className="border-b-2 border-ink bg-plate">
      <Wrap className="flex flex-wrap items-center gap-x-8 gap-y-3 py-3.5 max-sm:gap-x-2 max-sm:gap-y-2.5 max-sm:pt-3 max-sm:pb-2">
        <Logo />
        {/* Phones: logo and lights share the top row, the nav gets the full row below. */}
        <nav aria-label="Main" className="flex flex-wrap gap-1 max-sm:order-last max-sm:-mx-3 max-sm:w-[calc(100%+24px)] max-sm:justify-between">
          {LINKS.map((link) => (
            // NavLink sets aria-current="page" on the current page's link, which
            // the aria-[current=page]: classes turn ink.
            <NavLink
              key={link.to}
              to={link.to}
              className="inline-flex h-11 items-center rounded-sm px-3 text-[17px] font-extrabold tracking-[0.05em] uppercase no-underline transition-colors duration-160 ease-out font-stretch-[75%] hover:bg-rack aria-[current=page]:bg-ink aria-[current=page]:text-paper"
            >
              <Quoted>{link.label}</Quoted>
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto">
          <LightsToggle />
        </div>
      </Wrap>
    </header>
  );
}
