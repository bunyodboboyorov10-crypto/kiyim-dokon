export const formatPrice = (amount: number): string => {
  return new Intl.NumberFormat('uz-UZ').format(amount) + ' UZS';
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const COLOR_MAP: Record<string, string> = {
  white: '#FFFFFF',
  'triple white': '#FFFFFF',
  'off-white': '#F8F8F6',
  black: '#111111',
  'matte black': '#1A1A1A',
  camel: '#C19A6B',
  'dark indigo': '#1C2951',
  stonewash: '#728FA5',
  'sky blue': '#87CEEB',
  'emerald green': '#046307',
  'blush pink': '#FFD1DC',
  beige: '#E8DCCA',
  'heather grey': '#9E9E9E',
  navy: '#000080',
  'mustard yellow': '#E1AD01',
  multi: 'linear-gradient(45deg, #FF6B6B, #4ECDC4, #FFE66D)',
  'cognac brown': '#9A463D',
  tan: '#D2B48C',
  'gold / green g-15': '#B5945D',
  'black / polarized grey': '#2B2B2B',
};

export const IMAGE_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="533" viewBox="0 0 400 533" fill="%23f1f1f1"><rect width="400" height="533" fill="%23f5f5f5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%23999999">STYLESTORE</text></svg>';

export const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = IMAGE_FALLBACK;
};
