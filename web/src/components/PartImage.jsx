import { useState } from 'react';
import Label from './ui/Label.jsx';
import { stripes } from './ui/styles.js';
import { cn } from '../lib/cn.js';

/**
 * Shopify's image CDN resizes on request (?width=), so a 64px thumbnail
 * doesn't download a full-size photo. Other hosts are used as-is.
 * @param {string} url
 * @param {number} width
 */
function sized(url, width) {
  try {
    const u = new URL(url);
    if (u.hostname === 'cdn.shopify.com') u.searchParams.set('width', String(width));
    return u.href;
  } catch {
    return url;
  }
}

/**
 * The product photo from a shop's listing, shown by URL (never re-hosted).
 * Sits on a white sticker so white-background product shots look right in
 * both themes. A missing or broken photo becomes a plain striped plate.
 * @param {{ src: string|null, alt: string, size: number }} props
 */
export default function PartImage({ src, alt, size }) {
  const [failed, setFailed] = useState(false);
  const showPhoto = src && !failed;

  return (
    <span
      className={cn(
        'flex flex-none items-center justify-center overflow-hidden rounded-md border-2 border-ink',
        showPhoto ? 'bg-sticker' : stripes,
      )}
      style={{ width: size, height: size }}
    >
      {showPhoto ? (
        <img
          src={sized(src, Math.min(800, size * 2))}
          alt={alt}
          loading="lazy"
          decoding="async"
          width={size}
          height={size}
          className="h-full w-full object-contain p-[6%]"
          onError={() => setFailed(true)}
        />
      ) : (
        <Label className="bg-plate px-1 text-ink-muted">{size >= 120 ? 'No photo' : ''}</Label>
      )}
    </span>
  );
}
