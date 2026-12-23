import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Tag, X, Sprout } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import ProductCard from '../../components/ProductCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { PRODUCT_CATEGORIES } from '../../utils/constants';

const MarketplacePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'All',
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    offersOnly: searchParams.get('offersOnly') === 'true',
    inStockOnly: true,
    sort: 'newest',
    page: 1,
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.category && filters.category !== 'All') params.set('category', filters.category);
      if (filters.location) params.set('location', filters.location);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
      if (filters.offersOnly) params.set('offersOnly', 'true');
      if (filters.inStockOnly) params.set('inStockOnly', 'true');
      else params.set('availableOnly', 'false');
      params.set('sort', filters.sort);
      params.set('page', filters.page);
      params.set('limit', '100');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    if (key === 'search') {
      if (value) searchParams.set('search', value);
      else searchParams.delete('search');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category: 'All',
      location: '',
      minPrice: '',
      maxPrice: '',
      offersOnly: false,
      inStockOnly: true,
      sort: 'newest',
      page: 1,
    });
    setSearchParams({});
  };

  return (
    <PublicLayout>
      {/* Header Banner */}
      <section className="bg-forest-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-harvest-300">
                Direct Farm Trade
              </span>
              <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
                Agricultural Product Marketplace
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-forest-100/80">
                Browse farm-fresh vegetables, fruits, grains, pulses, spices, dairy, and fodder
                sourced directly from verified farmers and goshalas.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-harvest-200">
              <Sprout className="h-4 w-4" />
              <span>{pagination.total} listings available</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-800/50" />
              <input
                type="text"
                placeholder="Search tomatoes, wheat, turmeric, A2 ghee..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="w-full rounded-xl bg-white py-3 pl-10 pr-4 text-sm text-forest-950 placeholder-forest-900/40 shadow-sm focus:outline-none focus:ring-2 focus:ring-harvest-400"
              />
            </div>
            <button
              onClick={() => setShowFilters((s) => !s)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest-800 px-5 py-3 text-sm font-semibold text-white ring-1 ring-forest-700 hover:bg-forest-700 sm:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-forest-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-harvest-400"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="stock_desc">Highest Stock</option>
            </select>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Category Pills */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => updateFilter('category', cat)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filters.category === cat
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'border border-forest-200 bg-white text-forest-800 hover:bg-forest-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Sidebar Filters */}
          <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
            <div className="card sticky top-20 space-y-5 p-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-forest-950">
                  <SlidersHorizontal className="h-4 w-4 text-forest-600" /> Refine Results
                </h3>
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                >
                  <X className="h-3 w-3" /> Reset
                </button>
              </div>

              <div>
                <label className="label-text">Location (District / State)</label>
                <input
                  type="text"
                  list="product-location-options"
                  className="input-field"
                  placeholder="e.g. Tirupati, Guntur, Hyderabad"
                  value={filters.location}
                  onChange={(e) => updateFilter('location', e.target.value)}
                />
                <datalist id="product-location-options">
                  <option value="Tirupati" />
                  <option value="Chittoor" />
                  <option value="Nellore" />
                  <option value="Guntur" />
                  <option value="Vijayawada" />
                  <option value="Hyderabad" />
                </datalist>
              </div>

              <div>
                <label className="label-text">Price Range (₹)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) => updateFilter('minPrice', e.target.value)}
                  />
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2.5 border-t border-forest-100 pt-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-forest-900">
                  <input
                    type="checkbox"
                    checked={filters.offersOnly}
                    onChange={(e) => updateFilter('offersOnly', e.target.checked)}
                    className="h-4 w-4 rounded border-forest-300 text-forest-700 focus:ring-forest-500"
                  />
                  <Tag className="h-4 w-4 text-harvest-600" /> Daily / Weekly Offers
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-forest-900">
                  <input
                    type="checkbox"
                    checked={filters.inStockOnly}
                    onChange={(e) => updateFilter('inStockOnly', e.target.checked)}
                    className="h-4 w-4 rounded border-forest-300 text-forest-700 focus:ring-forest-500"
                  />
                  In Stock Only
                </label>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <LoadingSpinner message="Fetching fresh produce..." />
            ) : products.length === 0 ? (
              <EmptyState
                title="No matching products found"
                description="Try adjusting your search query, category, or price range to discover more listings."
                action={
                  <button onClick={resetFilters} className="btn-secondary">
                    Clear All Filters
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {pagination.pages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      disabled={pagination.page <= 1}
                      onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                      className="btn-secondary py-2 px-4"
                    >
                      Previous
                    </button>
                    <span className="px-3 text-sm font-semibold text-forest-900">
                      Page {pagination.page} of {pagination.pages}
                    </span>
                    <button
                      disabled={pagination.page >= pagination.pages}
                      onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                      className="btn-secondary py-2 px-4"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default MarketplacePage;
