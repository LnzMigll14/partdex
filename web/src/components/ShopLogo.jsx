import { useState } from 'react';

// Real shop logos, downloaded once from each shop's own site (CLAUDE.md, Logo).
const LOGOS = {
  datablitz: '/logos/datablitz.jpg',
  villman: '/logos/villman.png',
};

/**
 * The shop's real logo on a white sticker, so its own colors read in both themes.
 * Falls back to the shop's name if there's no logo file.
 * @param {{ shop: { id: string, name: string }, height?: number, decorative?: boolean }} props
 *   decorative: true when the shop's name is already written next to the logo
 */
export default function ShopLogo({ shop, height = 28, decorative = false }) {
  const [failed, setFailed] = useState(false);
  const src = LOGOS[shop.id];
  const pad = Math.max(3, Math.round(height / 9));

  return (
    <span
      className="inline-flex flex-none items-center justify-center rounded-sm border border-ink bg-sticker"
      style={{ height, padding: `${pad}px ${pad * 1.5}px` }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={decorative ? '' : shop.name}
          height={height - pad * 2 - 2}
          className="block h-full w-auto"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-[13px] font-extrabold uppercase text-on-sticker" aria-hidden={decorative}>
          {shop.name}
        </span>
      )}
    </span>
  );
}
