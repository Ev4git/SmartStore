import React, { useState, useMemo } from 'react';
import {
  Filter,
  ArrowUpDown,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  Flame,
  Award,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { HeroBanner } from './HeroBanner';
import { formatBDT } from '../../utils/helpers';

interface StorefrontCatalogProps {
  searchQuery: string;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  onViewProduct: (product: Product) => void;
  onOpenCategories: () => void;
}

export const StorefrontCatalog: React.FC<StorefrontCatalogProps> = ({
  searchQuery,
  selectedCategory,
  setSelectedCategory,
  onViewProduct,
  onOpenCategories,
}) => {
  const { products, categories } = useApp();

  // Filter states
  const [selectedBrand, setSelectedBrand] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(300000);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'>('featured');

  // Recently viewed products history
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(['PRD-1001', 'PRD-1002', 'PRD-1006']);

  const handleProductClick = (product: Product) => {
    // Add to recently viewed without duplicates
    setRecentlyViewedIds(prev => [product.id, ...prev.filter(id => id !== product.id)].slice(0, 4));
    onViewProduct(product);
  };

  // Extract unique brands for filter dropdown
  const uniqueBrands = useMemo(() => {
    const brands = Array.from(new Set(products.map(p => p.brand).filter(Boolean)));
    return brands.sort();
  }, [products]);

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Search check
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query) ||
        p.brand.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query);

      // Category check
      const matchesCategory =
        !selectedCategory || p.category.toLowerCase() === selectedCategory.toLowerCase();

      // Brand check
      const matchesBrand = !selectedBrand || p.brand === selectedBrand;

      // In stock check
      const matchesStock = !inStockOnly || p.stock > 0;

      // Price check
      const matchesPrice = p.price >= minPrice && p.price <= maxPrice;

      // Rating check
      const matchesRating = p.rating >= minRating;

      return matchesSearch && matchesCategory && matchesBrand && matchesStock && matchesPrice && matchesRating;
    });
  }, [products, searchQuery, selectedCategory, selectedBrand, inStockOnly, minPrice, maxPrice, minRating]);

  // Sort products
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    switch (sortBy) {
      case 'price-asc':
        return list.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return list.sort((a, b) => b.price - a.price);
      case 'rating':
        return list.sort((a, b) => b.rating - a.rating);
      case 'newest':
        return list.sort((a, b) => b.id.localeCompare(a.id));
      case 'featured':
      default:
        return list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }
  }, [filteredProducts, sortBy]);

  // Distinct curated product groupings
  const featuredProducts = useMemo(() => products.filter(p => p.isFeatured).slice(0, 4), [products]);
  const newArrivalProducts = useMemo(() => products.filter(p => p.isNewArrival).slice(0, 4), [products]);
  const bestSellerProducts = useMemo(() => products.filter(p => p.isBestSeller).slice(0, 4), [products]);
  const specialOffers = useMemo(() => products.filter(p => p.discount && p.discount > 0).slice(0, 4), [products]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .map(id => products.find(p => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [recentlyViewedIds, products]);

  const resetAllFilters = () => {
    setSelectedCategory('');
    setSelectedBrand('');
    setInStockOnly(false);
    setMinPrice(0);
    setMaxPrice(300000);
    setMinRating(0);
    setSortBy('featured');
  };

  const hasActiveFilters = Boolean(
    selectedCategory || selectedBrand || inStockOnly || minPrice > 0 || maxPrice < 300000 || minRating > 0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-12">
      {/* 1. Hero Banner (displayed when no specific search is active) */}
      {!searchQuery && !selectedCategory && (
        <HeroBanner
          onExplore={() => {
            const el = document.getElementById('all-products-section');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          onSpecialOffers={() => {
            const el = document.getElementById('special-offers-section');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      )}

      {/* 2. Featured Products Carousel/Grid (when on homepage) */}
      {!searchQuery && !selectedCategory && featuredProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 leading-tight">Featured Highlights</h2>
                <p className="text-xs text-slate-500">Handpicked top performers across departments</p>
              </div>
            </div>
            <button
              onClick={() => {
                const el = document.getElementById('all-products-section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              View Full Catalog →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={handleProductClick}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. Special Offers Section */}
      {!searchQuery && !selectedCategory && specialOffers.length > 0 && (
        <section id="special-offers-section" className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 leading-tight">Special Offers & Deals</h2>
                <p className="text-xs text-slate-500">Exclusive discounts with limited warehouse quantity</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {specialOffers.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={handleProductClick}
              />
            ))}
          </div>
        </section>
      )}

      {/* 4. Best Sellers Section */}
      {!searchQuery && !selectedCategory && bestSellerProducts.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 leading-tight">Best Sellers</h2>
                <p className="text-xs text-slate-500">Most ordered items with high customer ratings</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {bestSellerProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={handleProductClick}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. Main Product Catalog Section with Filters */}
      <section id="all-products-section" className="space-y-6 pt-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-slate-900">
                {selectedCategory ? `${selectedCategory} Products` : 'All Warehouse Products'}
              </h2>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                {sortedProducts.length} items
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Live inventory pricing in BDT (৳) with instant stock reservation on checkout
            </p>
          </div>

          {/* Sorting Control */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Sort By:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-700 shadow-2xs focus:outline-hidden focus:border-indigo-600"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-700">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <span>Filters:</span>
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-medium text-slate-700"
          >
            <option value="">All Categories ({categories.length})</option>
            {categories.map(c => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Brand Dropdown */}
          <select
            value={selectedBrand}
            onChange={e => setSelectedBrand(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-medium text-slate-700"
          >
            <option value="">All Brands ({uniqueBrands.length})</option>
            {uniqueBrands.map(b => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          {/* In Stock Only Toggle */}
          <label className="flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-300">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={e => setInStockOnly(e.target.checked)}
              className="text-indigo-600 rounded"
            />
            <span>In Stock Only</span>
          </label>

          {/* Rating filter */}
          <select
            value={minRating}
            onChange={e => setMinRating(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-medium text-slate-700"
          >
            <option value={0}>All Ratings</option>
            <option value={4.5}>4.5★ & Above</option>
            <option value={4.8}>4.8★ & Above</option>
          </select>

          {/* Reset Filters button if any active */}
          {hasActiveFilters && (
            <button
              onClick={resetAllFilters}
              className="text-rose-600 font-bold hover:underline ml-auto flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Product Cards Grid */}
        {sortedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-800">No products found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No items match your filter selection. Try resetting filters or search for another keyword.
              </p>
            </div>
            <button
              onClick={resetAllFilters}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {sortedProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={handleProductClick}
              />
            ))}
          </div>
        )}
      </section>

      {/* 6. Recently Viewed Products Section */}
      {recentlyViewedProducts.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <h3 className="text-base font-bold text-slate-900">Recently Viewed</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {recentlyViewedProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={handleProductClick}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
