import { create } from 'zustand'
import { memoizeDerived } from './memoize'
import { resolveCustomerProductStock } from '@/modules/customer/utils/looseQuantity'

const DEFAULT_FILTERS = {
  query: '',
  category: 'all',
  brands: [],
  minPrice: 0,
  maxPrice: 5000,
  minRating: 0,
  inStockOnly: false,
  sort: 'relevance',
}

const etaMinutes = (eta) => Number(String(eta).match(/\d+/)?.[0] ?? 999)

const normalizeBrandKey = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Match a product's manufacturer (`groupName`) against selected brand names from GET /api/groups. */
export function productMatchesAnyBrand(product, brands) {
  const key = normalizeBrandKey(product?.groupName)
  if (!key) return false
  return brands.some((brand) => normalizeBrandKey(brand) === key)
}

/**
 * Filtering + sorting, memoised on (products, filters) so `results()` hands back
 * the same array reference until one of them actually changes. Without this,
 * `useCatalogStore((s) => s.results())` re-renders forever — see ./memoize.
 */
const computeResults = memoizeDerived((products, f) => {
  const q = f.query.trim().toLowerCase()
  const list = products.filter((p) => {
    if (q && !`${p.name} ${p.brand} ${p.desc}`.toLowerCase().includes(q)) return false
    if (f.category !== 'all' && p.cat !== f.category) return false
    if (f.brands.length && !productMatchesAnyBrand(p, f.brands)) return false
    if (p.price < f.minPrice || p.price > f.maxPrice) return false
    if (p.rating < f.minRating) return false
    if (f.inStockOnly && !resolveCustomerProductStock(p, p.stock).inStock) return false
    return true
  })

  const sorted = [...list]
  if (f.sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
  if (f.sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
  if (f.sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
  if (f.sort === 'eta') sorted.sort((a, b) => etaMinutes(a.eta) - etaMinutes(b.eta))
  return sorted
})

/** Catalog + search filters. Everything here is filled from the product APIs. */
export const useCatalogStore = create((set, get) => ({
  products: [],
  categories: [],
  categoriesLoaded: false,
  brands: [],
  brandsLoaded: false,
  totalProducts: null,
  wishlist: [],
  filters: { ...DEFAULT_FILTERS },
  loading: false,

  setFilter: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

  toggleBrand: (brand) =>
    set((s) => ({
      filters: {
        ...s.filters,
        brands: s.filters.brands.includes(brand)
          ? s.filters.brands.filter((b) => b !== brand)
          : [...s.filters.brands, brand],
      },
    })),

  toggleWishlist: (id) =>
    set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((w) => w !== id) : [...s.wishlist, id] })),

  getProduct: (id) => get().products.find((p) => p.id === id) ?? null,

  mergeProducts: (incoming) =>
    set((s) => {
      if (!incoming?.length) return s
      const byId = new Map(s.products.map((p) => [String(p.id), p]))
      incoming.forEach((p) => byId.set(String(p.id), p))
      return { products: [...byId.values()] }
    }),

  /** Replace the catalog with live API products (used on search / browse). */
  setProductsFromApi: (incoming) => set({ products: incoming ?? [], apiCatalogLoaded: true }),

  setCategoriesFromApi: (incoming) => set({ categories: incoming ?? [], categoriesLoaded: true }),

  setBrandsFromApi: (incoming) => set({ brands: incoming ?? [], brandsLoaded: true }),

  setTotalProducts: (totalProducts) => set({ totalProducts }),

  setLoading: (loading) => set({ loading }),

  results: () => computeResults(get().products, get().filters),
}))

export default useCatalogStore
