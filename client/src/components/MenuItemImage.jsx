import { useState } from 'react';
import { menuImageUrl } from '../utils/restaurantMenu';

export default function MenuItemImage({ item, className = '' }) {
  const [src, setSrc] = useState(menuImageUrl(item.id));
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`fp-menu-item-photo fp-menu-item-photo--fallback ${className}`}
        style={{ background: item.imageBg || '#f5f5f5' }}
      >
        <span className="fp-menu-item-emoji">{item.imageEmoji || '🍽️'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={item.name}
      className={`fp-menu-item-photo ${className}`}
      onError={() => {
        if (src.endsWith('.png')) {
          setSrc(`/menu/${item.id}.webp`);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
