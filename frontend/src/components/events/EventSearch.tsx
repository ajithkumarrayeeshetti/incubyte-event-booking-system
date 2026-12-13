import React, { useState, useEffect } from 'react';
import { SearchFilters } from '../../types';
import { Search, MapPin, IndianRupee, RotateCcw, SlidersHorizontal } from 'lucide-react';

interface EventSearchProps {
  filters: SearchFilters;
  onFilterChange: (newFilters: SearchFilters) => void;
  onClearFilters: () => void;
}

export const EventSearch: React.FC<EventSearchProps> = ({
  filters,
  onFilterChange,
  onClearFilters,
}) => {
  const [searchTerm, setSearchTerm] = useState(filters.name || '');
  const [venueTerm, setVenueTerm] = useState(filters.venue || '');
  const [minPrice, setMinPrice] = useState<string>(filters.minPrice?.toString() || '');
  const [maxPrice, setMaxPrice] = useState<string>(filters.maxPrice?.toString() || '');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Debounced update for search term
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm !== (filters.name || '')) {
        onFilterChange({ ...filters, name: searchTerm || undefined });
      }
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const handleVenueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({ ...filters, venue: venueTerm || undefined });
  };

  const handlePriceApply = () => {
    onFilterChange({
      ...filters,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    });
  };

  const hasActiveFilters = !!(
    filters.name ||
    filters.venue ||
    (filters.category && filters.category !== 'All Events') ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined
  );

  return (
    <div className="w-full bg-white rounded-featured border border-border p-4 sm:p-6 shadow-sm space-y-4">
      {/* Top Search Toolbar */}
      <div className="flex flex-col md:flex-row items-center gap-3">
        {/* Name Search */}
        <div className="relative flex-1 w-full">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search events by title or keyword..."
            className="w-full pl-10 pr-4 py-2.5 bg-bg-page border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
          />
        </div>

        {/* Venue Filter */}
        <form onSubmit={handleVenueSubmit} className="relative w-full md:w-64">
          <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            value={venueTerm}
            onChange={(e) => setVenueTerm(e.target.value)}
            placeholder="City or Venue..."
            className="w-full pl-10 pr-4 py-2.5 bg-bg-page border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
          />
        </form>

        {/* Advanced Filters Toggle & Reset */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-4 py-2.5 text-sm font-semibold rounded-button border transition-colors flex items-center gap-2 ${
              showAdvanced || filters.minPrice !== undefined || filters.maxPrice !== undefined
                ? 'bg-brand-navy text-white border-brand-navy'
                : 'bg-white text-text-secondary border-border hover:text-brand-navy'
            }`}
          >
            <SlidersHorizontal size={16} />
            Price Filter
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setVenueTerm('');
                setMinPrice('');
                setMaxPrice('');
                onClearFilters();
              }}
              className="px-3 py-2.5 text-xs font-semibold text-brand-crimson hover:bg-red-50 rounded-button transition-colors flex items-center gap-1.5"
              title="Clear all active filters"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filter Drawer (Price Range) */}
      {showAdvanced && (
        <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-4 items-end animate-fade-in">
          <div>
            <label
              htmlFor="min-price"
              className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1"
            >
              Min Price (₹)
            </label>
            <div className="relative">
              <IndianRupee size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                id="min-price"
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="w-full pl-9 pr-3 py-2 bg-bg-page border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="max-price"
              className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1"
            >
              Max Price (₹)
            </label>
            <div className="relative">
              <IndianRupee size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                id="max-price"
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="10000"
                className="w-full pl-9 pr-3 py-2 bg-bg-page border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
              />
            </div>
          </div>

          <div>
            <button
              type="button"
              data-testid="apply-price-filter"
              onClick={handlePriceApply}
              className="w-full py-2 px-4 bg-brand-navy hover:bg-black text-white text-sm font-semibold rounded-button transition-colors"
            >
              Apply Price Filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
};