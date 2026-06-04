/** Logo file keys — images live in client/public/logos/ (see README there). */
export const LOGO_KEYS = {
  mcdonalds: 'mcdonalds',
  kfc: 'kfc',
  tealive: 'tealive',
  dominos: 'dominos',
  richeese: 'richeese',
  oldtown: 'oldtown',
};

/** Top promo banner (2×2 grid): KFC, Tealive, Domino's, Richeese */
export const PROMO_BANNER_LOGOS = [
  { key: LOGO_KEYS.kfc, alt: 'KFC' },
  { key: LOGO_KEYS.tealive, alt: 'Tealive' },
  { key: LOGO_KEYS.dominos, alt: "Domino's" },
  { key: LOGO_KEYS.richeese, alt: 'Richeese Factory' },
];

export function logoUrl(key, ext = 'png') {
  return `/logos/${key}.${ext}`;
}
