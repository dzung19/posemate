import { create } from 'zustand';
import type { PoseCategoryId, SubCategoryId } from '@/types/pose';

interface CatalogState {
  selectedCategory: PoseCategoryId;
  selectedSubCategory: SubCategoryId;
  searchQuery: string;
  setCategory: (category: PoseCategoryId) => void;
  setSubCategory: (subCategory: SubCategoryId) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

export const useCatalogStore = create<CatalogState>((set) => ({
  selectedCategory: 'trending',
  selectedSubCategory: 'all',
  searchQuery: '',
  setCategory: (selectedCategory) =>
    set({ selectedCategory, selectedSubCategory: 'all' }),
  setSubCategory: (selectedSubCategory) => set({ selectedSubCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  resetFilters: () =>
    set({ selectedCategory: 'all', selectedSubCategory: 'all', searchQuery: '' }),
}));
