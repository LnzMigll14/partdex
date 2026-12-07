import { Link } from 'react-router-dom';
import Wrap from './ui/Wrap.jsx';
import Label from './ui/Label.jsx';
import Quoted from './ui/Quoted.jsx';

const LINKS = [
  { to: '/search', label: 'Search' },
  { to: '/deals', label: 'Deals' },
  { to: '/shops', label: 'Shops' },
];

export default function Footer() {
  return (
    <footer className="border-t border-on-nylon bg-nylon text-on-nylon">
      <Wrap className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5 pt-7 pb-11">
        <p className="m-0 max-w-[64ch] text-sm leading-[21px]">
          Partdex doesn't sell anything. Prices are checked once a day, so confirm the price at the shop before you buy.
          Shop logos belong to their owners. Partdex isn't affiliated with any shop.
        </p>
        <Label as="nav" aria-label="Footer" className="flex gap-6">
          {LINKS.map((link) => (
            <Link key={link.to} className="no-underline hover:underline" to={link.to}>
              <Quoted>{link.label}</Quoted>
            </Link>
          ))}
        </Label>
      </Wrap>
    </footer>
  );
}
