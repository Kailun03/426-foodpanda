import { useState } from 'react';
import { logoUrl } from '../data/logos';

/**
 * Shows brand image from /public/logos/{key}.png (or .webp / .svg).
 * Falls back to emoji if the file is missing.
 */
export default function BrandLogo({ logoKey, alt, emoji = '🍽️', className = '' }) {
  const [src, setSrc] = useState(logoUrl(logoKey, 'png'));
  const [failed, setFailed] = useState(false);

  const tryNext = () => {
    if (src.endsWith('.png')) {
      setSrc(logoUrl(logoKey, 'webp'));
    } else if (src.endsWith('.webp')) {
      setSrc(logoUrl(logoKey, 'svg'));
    } else {
      setFailed(true);
    }
  };

  if (failed) {
    return (
      <span className={`brand-logo-fallback ${className}`} aria-hidden="true">
        {emoji}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`brand-logo ${className}`}
      onError={tryNext}
    />
  );
}
