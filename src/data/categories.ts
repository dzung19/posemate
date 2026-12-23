import type { AspectRatioKey, CategoryMeta, SubCategoryMeta } from '@/types/pose';

export const POSE_CATEGORIES: CategoryMeta[] = [
  { id: 'trending', label: 'Trending', icon: 'flame' },
  { id: 'female', label: 'Nữ', icon: 'sparkles' },
  { id: 'male', label: 'Nam', icon: 'person' },
  { id: 'couple', label: 'Cặp đôi', icon: 'heart' },
  { id: 'group', label: 'Nhóm / GĐ', icon: 'people' },
  { id: 'all', label: 'Tất cả', icon: 'grid' },
];

export const SUB_CATEGORIES: SubCategoryMeta[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'cafe', label: 'Quán café' },
  { id: 'ao-dai', label: 'Tết / Áo dài' },
  { id: 'portrait', label: 'Chân dung' },
  { id: 'dynamic', label: 'Năng động' },
  { id: 'beach', label: 'Biển' },
  { id: 'street', label: 'Đường phố' },
  { id: 'travel', label: 'Du lịch' },
  { id: 'family', label: 'Gia đình' },
];

export const ASPECT_RATIOS: { key: AspectRatioKey; label: string; value: number }[] = [
  { key: '3:4', label: '3:4', value: 3 / 4 },
  { key: '1:1', label: '1:1', value: 1 },
  { key: '2:3', label: '2:3', value: 2 / 3 },
  { key: '9:16', label: '9:16', value: 9 / 16 },
];
