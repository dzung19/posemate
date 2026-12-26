import type { PoseItem } from '@/types/pose';

export type PhotoboothLayout = 'strip_1x4' | 'grid_2x2';

export type PhotoboothFrameId =
  | 'classic_white'
  | 'noir_black'
  | 'film_35mm'
  | 'cream_editorial'
  | 'tet_red_gold';

export type PhotoboothPackId =
  | 'trending'
  | 'ao-dai'
  | 'cafe'
  | 'couple'
  | 'random'
  | 'none';

export interface PhotoboothSlot {
  uri: string;
  poseId: string;
  poseTitle: string;
}

export interface PhotoboothFrameTheme {
  id: PhotoboothFrameId;
  bg: string;
  photoBg: string;
  border: string;
  text: string;
  mutedText: string;
  accent: string;
  isFilmStrip?: boolean;
  sprocketColor?: string;
}

export const PHOTOBOOTH_FRAMES: PhotoboothFrameTheme[] = [
  {
    id: 'classic_white',
    bg: '#FAFAFA',
    photoBg: '#E4E4E7',
    border: 'rgba(17, 17, 19, 0.12)',
    text: '#111113',
    mutedText: '#71717A',
    accent: '#111113',
  },
  {
    id: 'noir_black',
    bg: '#09090B',
    photoBg: '#18181B',
    border: 'rgba(255, 255, 255, 0.14)',
    text: '#FAFAFA',
    mutedText: '#A1A1AA',
    accent: '#E5A93C',
  },
  {
    id: 'film_35mm',
    bg: '#121214',
    photoBg: '#1C1C20',
    border: 'rgba(255, 255, 255, 0.12)',
    text: '#F4F4F5',
    mutedText: '#A1A1AA',
    accent: '#E5A93C',
    isFilmStrip: true,
    sprocketColor: '#27272A',
  },
  {
    id: 'cream_editorial',
    bg: '#F4EFE6',
    photoBg: '#E7E0D3',
    border: 'rgba(68, 56, 42, 0.14)',
    text: '#2C241B',
    mutedText: '#786B5B',
    accent: '#B87914',
  },
  {
    id: 'tet_red_gold',
    bg: '#6E1318',
    photoBg: '#4E0C10',
    border: 'rgba(245, 196, 81, 0.55)',
    text: '#FCE8B2',
    mutedText: '#E8BE70',
    accent: '#F5C451',
  },
];

export const PHOTOBOOTH_PACK_IDS: PhotoboothPackId[] = [
  'trending',
  'ao-dai',
  'cafe',
  'couple',
  'random',
  'none',
];

/**
 * Picks a deterministic or randomized 4-pose sequence for a photobooth session.
 * Returns [] when `packId === 'none'` (free-shoot without overlay).
 */
export function pickPhotoboothPoseSequence(
  catalog: PoseItem[],
  packId: PhotoboothPackId
): PoseItem[] {
  if (packId === 'none' || catalog.length === 0) return [];

  let pool: PoseItem[] = [];
  if (packId === 'trending') {
    pool = catalog.filter((p) => p.isTrending);
  } else if (packId === 'ao-dai') {
    pool = catalog.filter((p) => p.subCategories.includes('ao-dai'));
  } else if (packId === 'cafe') {
    pool = catalog.filter((p) => p.subCategories.includes('cafe'));
  } else if (packId === 'couple') {
    pool = catalog.filter((p) => p.category === 'couple');
  } else if (packId === 'random') {
    const copy = [...catalog];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    pool = copy;
  }

  const merged = pool.length >= 4 ? pool : [...pool, ...catalog.filter((p) => !pool.includes(p))];
  const result: PoseItem[] = [];
  for (let i = 0; i < 4; i += 1) {
    result.push(merged[i % merged.length]);
  }
  return result;
}

export function swapPhotoboothSlots<T>(slots: T[], indexA: number, indexB: number): T[] {
  if (
    indexA === indexB ||
    indexA < 0 ||
    indexB < 0 ||
    indexA >= slots.length ||
    indexB >= slots.length
  ) {
    return slots;
  }
  const next = [...slots];
  const temp = next[indexA];
  next[indexA] = next[indexB];
  next[indexB] = temp;
  return next;
}

export function formatPhotoboothDate(date: Date = new Date()): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}.${m}.${y}`;
}
