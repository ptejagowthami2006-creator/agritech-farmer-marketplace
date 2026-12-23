import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, X, Landmark } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import LandCard from '../../components/LandCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { SOIL_TYPES, WATER_SOURCES, LAND_TYPES, INDIAN_LOCATIONS } from '../../utils/constants';

const LandLeasingPage = () => {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    location: 'All',
    landType: 'All',
    soilType: 'All',
    waterAvailability: 'All',
    minAcreage: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
  });

  const fetchLands = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.location && filters.location !== 'All') params.set('location', filters.location);
      if (filters.landType && filters.landType !== 'All') params.set('landType', filters.landType);
      if (filters.soilType !== 'All') params.set('soilType', filters.soilType);
      if (filters.waterAvailability !== 'All') params.set('waterAvailability', filters.waterAvailability);
      if (filters.minAcreage) params.set('minAcreage', filters.minAcreage);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
      params.set('limit', '50');
      params.set('sort', filters.sort);

      const { data } = await api.get(`/lands?${params.toString()}`);
      setLands(data.lands || []);
    } catch {
      setLands([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLands();
  }, [fetchLands]);

  const reset = () =>
    setFilters({
      search: '',
      location: 'All',
      landType: 'All',
      soilType: 'All',
      waterAvailability: 'All',
      minAcreage: '',
      minPrice: '',
      maxPrice: '',
      sort: 'newest',
    });

  return (
    <PublicLayout>
      <section className="bg-forest-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-harvest-300">
            Land Leasing Portal
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            Agricultural Land Available for Lease
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-forest-100/80">
            Find fertile farmland with transparent soil details, irrigation availability, acreage,
            and direct landowner contact. Farmers & goshalas can submit lease requests online.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-800/50" />
              <input
                type="text"
                placeholder="Search by plot title, crop suitability, district..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full rounded-xl bg-white py-3 pl-10 pr-4 text-sm text-forest-950 placeholder-forest-900/40 focus:outline-none focus:ring-2 focus:ring-harvest-400"
              />
            </div>
            <select
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
              className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-forest-900 focus:outline-none"
            >
              <option value="newest">Newest Listings</option>
              <option value="price_asc">Rent: Low to High</option>
              <option value="price_desc">Rent: High to Low</option>
              <option value="acreage_desc">Largest Area First</option>
            </select>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-4">
          <aside className="card h-fit space-y-4 p-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-forest-950">
                <SlidersHorizontal className="h-4 w-4 text-forest-600" /> Filters
              </h3>
              <button
                onClick={reset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
              >
                <X className="h-3 w-3" /> Reset
              </button>
            </div>

            <div>
              <label className="label-text">Land Type</label>
              <select
                className="input-field"
                value={filters.landType}
                onChange={(e) => setFilters({ ...filters, landType: e.target.value })}
              >
                {LAND_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Location</label>
              <select
                className="input-field"
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              >
                {INDIAN_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Soil Type</label>
              <select
                className="input-field"
                value={filters.soilType}
                onChange={(e) => setFilters({ ...filters, soilType: e.target.value })}
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Water Source</label>
              <select
                className="input-field"
                value={filters.waterAvailability}
                onChange={(e) => setFilters({ ...filters, waterAvailability: e.target.value })}
              >
                {WATER_SOURCES.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Minimum Acreage</label>
              <input
                type="number"
                min="0"
                step="0.5"
                className="input-field"
                placeholder="e.g. 2"
                value={filters.minAcreage}
                onChange={(e) => setFilters({ ...filters, minAcreage: e.target.value })}
              />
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
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                />
                <input
                  type="number"
                  min="0"
                  className="input-field"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                />
              </div>
            </div>
          </aside>

          <div className="lg:col-span-3">
            {loading ? (
              <LoadingSpinner message="Loading agricultural land listings..." />
            ) : lands.length === 0 ? (
              <EmptyState
                icon={Landmark}
                title="No farmland matches your criteria"
                description="Try clearing a filter or broadening your location search."
                action={<button onClick={reset} className="btn-secondary">Reset Filters</button>}
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {lands.map((land) => (
                  <LandCard key={land._id} land={land} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default LandLeasingPage;
