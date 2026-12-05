'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import SmartFilter, { FilterCriteria } from '../../components/SmartFilter';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import AIFittingRoomModal from '@/components/AIFittingRoomModal';
import { useProductStore } from '@/store/products';
import { Product } from '@/data/types';

function CategoryPageInner() {
  const searchParams = useSearchParams();
  const cParam = searchParams.get('c') || '';

  const { products } = useProductStore();
  const [isMounted, setIsMounted] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');
  const [filters, setFilters] = useState<FilterCriteria>({
    colors: [],
    sizes: [],
    maxPrice: 10000,
  });
  const [tryOnProduct, setTryOnProduct] = useState<Product | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const headingTitle =
    cParam === 'new-men'
      ? "Men's Latest Drop"
      : cParam === 'new-women'
      ? "Women's Latest Drop"
      : 'New Arrivals';

  const filteredCatalog = useMemo(() => {
    if (!isMounted) return [];

    let list = products.filter((p) => {
      if (cParam === 'new-men' && p.category !== 'mens') return false;
      if (cParam === 'new-women' && p.category !== 'womens') return false;

      if (p.priceNumber > filters.maxPrice) return false;

      if (filters.sizes.length > 0) {
        const pSizes = (p.sizes || []).map((s) => s.toUpperCase());
        const matchesSize = filters.sizes.some((fs) => pSizes.includes(fs.toUpperCase()));
        if (!matchesSize) return false;
      }

      if (filters.colors.length > 0) {
        const haystack = [
          p.name,
          ...(p.colors || []),
          ...(p.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        const matchesColor = filters.colors.some((c) => haystack.includes(c.toLowerCase()));
        if (!matchesColor) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.priceNumber - b.priceNumber);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.priceNumber - a.priceNumber);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    }

    return list;
  }, [isMounted, products, cParam, filters, sortBy]);

  const activeFilterCount =
    filters.colors.length + filters.sizes.length + (filters.maxPrice < 10000 ? 1 : 0);

  return (
    <main className="min-h-screen pb-20 bg-white">
      <Navbar />

      <div className="max-w-[1440px] mx-auto px-4 md:px-8 mt-6">
        
        {/* Breadcrumb and Page Header */}
        <div className="flex flex-col mb-6">
          <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">
            <Link href="/" className="hover:text-black">Home</Link>
            <span className="text-gray-300">/</span>
            <span className="text-black">{headingTitle}</span>
          </div>
          <h1 className="text-3xl font-display font-medium text-black italic">{headingTitle}</h1>
        </div>

        {/* Filters Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-gray-100 sticky top-[72px] z-40 bg-white/95 backdrop-blur-md mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <button 
              type="button"
              onClick={() => setFilterOpen(true)}
              className="flex items-center space-x-2 border rounded px-4 py-1.5 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest text-black">Filter</span>
              {activeFilterCount > 0 && (
                <span className="bg-[#0055A4] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {filters.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, colors: prev.colors.filter((x) => x !== c) }))}
                  className="text-[10px] font-bold px-3 py-1 bg-gray-100 rounded-full flex items-center uppercase cursor-pointer hover:bg-gray-200"
                >
                  {c} <X className="w-3 h-3 ml-1.5" />
                </button>
              ))}
              {filters.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, sizes: prev.sizes.filter((x) => x !== s) }))}
                  className="text-[10px] font-bold px-3 py-1 bg-gray-100 rounded-full flex items-center uppercase cursor-pointer hover:bg-gray-200"
                >
                  Size {s} <X className="w-3 h-3 ml-1.5" />
                </button>
              ))}
              {filters.maxPrice < 10000 && (
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, maxPrice: 10000 }))}
                  className="text-[10px] font-bold px-3 py-1 bg-gray-100 rounded-full flex items-center uppercase cursor-pointer hover:bg-gray-200"
                >
                  Under ₹{filters.maxPrice.toLocaleString('en-IN')} <X className="w-3 h-3 ml-1.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Sort By:</span>
            <div className="relative flex items-center">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none bg-transparent text-xs font-bold text-black pr-5 py-1 outline-none cursor-pointer"
              >
                <option value="relevance">Relevance</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 pointer-events-none -ml-4" />
            </div>
          </div>
        </div>

        {/* Real Catalog Product Grid */}
        {filteredCatalog.length === 0 ? (
          <div className="py-24 text-center border border-gray-100 rounded-2xl bg-gray-50/40">
            <p className="text-lg font-black uppercase text-gray-800">No items match those filters</p>
            <button
              type="button"
              onClick={() => setFilters({ colors: [], sizes: [], maxPrice: 10000 })}
              className="mt-4 px-6 py-2.5 bg-black text-white rounded-full text-xs font-bold uppercase tracking-widest cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredCatalog.map((item) => (
              <ProductCard key={item.id} product={item} onTryOn={(chosen) => setTryOnProduct(chosen)} />
            ))}
          </div>
        )}
      </div>

      <SmartFilter
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        onChange={setFilters}
        resultCount={filteredCatalog.length}
      />

      {tryOnProduct && (
        <AIFittingRoomModal
          isOpen={true}
          onClose={() => setTryOnProduct(null)}
          productImage={tryOnProduct.image}
          brand={tryOnProduct.brand}
          name={tryOnProduct.name}
          price={tryOnProduct.priceNumber}
        />
      )}

      <Footer />
    </main>
  );
}

export default function CategoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center text-xs font-mono uppercase tracking-widest text-gray-400">Loading Drop...</div>}>
      <CategoryPageInner />
    </Suspense>
  );
}
