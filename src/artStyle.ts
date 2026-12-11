import { ART_STYLES, type ArtStyle } from './portraits/draw';

const KEY = 'chess-practice.art';

export function loadArtStyle(): ArtStyle {
  try {
    const v = localStorage.getItem(KEY);
    if (ART_STYLES.some((s) => s.id === v)) return v as ArtStyle;
  } catch {
    /* storage unavailable */
  }
  return 'pop';
}

export function saveArtStyle(style: ArtStyle) {
  try {
    localStorage.setItem(KEY, style);
  } catch {
    /* storage unavailable */
  }
}
