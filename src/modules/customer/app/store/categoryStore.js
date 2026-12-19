import { create } from 'zustand'

/** Categories and brands used by the storefront nav and the filter rail. */
export const useCategoryStore = create((set, get) => ({
  categories: [],
  brands: [],
  loading: false,

  setCategories: (categories) => set({ categories }),
  getBySlug: (slug) => get().categories.find((c) => c.slug === slug) ?? null,
  getById: (id) => get().categories.find((c) => c.id === id) ?? null,
  nameOf: (slug) => get().getBySlug(slug)?.name ?? slug,
}))

export default useCategoryStore
