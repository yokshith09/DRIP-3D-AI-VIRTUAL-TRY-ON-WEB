'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Sparkles, ChevronRight, Grid, Layers } from 'lucide-react';
import { useProductStore } from '@/store/products';
import { Product } from '@/data/types';
import { useParams, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WardrobeRail from '@/components/WardrobeRail';
import ProductCard from '@/components/ProductCard';
import AIFittingRoomModal from '@/components/AIFittingRoomModal';

const SECTION_MAP: Record<string, string[]> = {
  mens:        ['Shirts', 'Pants', 'Jeans', 'Sneakers', 'Accessories'],
  womens:      ['Shirts', 'Pants', 'Jeans', 'Sneakers', 'Accessories'],
  accessories: ['Accessories', 'Watches', 'Bags', 'Sunglasses', 'Jewelry'],
};

const CATEGORY_LABELS: Record<string, string> = {
  mens:        "MEN'S COLLECTION",
  womens:      "WOMEN'S COLLECTION",
  accessories: 'ACCESSORIES',
};

function CollectionPageInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const subParam = searchParams.get('sub');
  const categoryParam = (params?.category as string) ?? 'mens';
  let category = categoryParam.toLowerCase();
  
  if (category === 'men') category = 'mens';
  if (category === 'women') category = 'womens';

  const { products } = useProductStore();
  const [isMounted, setIsMounted] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(subParam || 'All');
  const [viewMode, setViewMode] = useState<'grid' | 'rail'>('grid');
  const [tryOnProduct, setTryOnProduct] = useState<Product | null>(null);
  
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (subParam) {
      setActiveSection(subParam);
    }
  }, [subParam]);

  const allProducts: (Product & { subcategory?: string })[] = isMounted ? products.filter(
    (p) => p.category === category
  ) : [];

  const sections = SECTION_MAP[category] ?? ['Shirts', 'Pants', 'Jeans', 'Sneakers'];

  const displayedProducts =
    activeSection === 'All'
      ? allProducts
      : allProducts.filter((p) => (p.subcategory ?? '').toLowerCase() === activeSection.toLowerCase());

  const label = CATEGORY_LABELS[category] ?? 'COLLECTION';

  return (
    <main className="min-h-screen bg-[#FAF9F7] font-sans text-gray-900">
      <Navbar />

      {/* ── AI FITTING ROOM BANNER ── */}
      <div className="bg-gray-950 text-white py-3 px-5 flex items-center justify-center gap-3 text-center">
        <Sparkles className="w-4 h-4 text-yellow-400 flex-shrink-0 animate-pulse" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em]">
          AI Fitting Room — Try any item on your virtual avatar instantly
        </p>
        <Link
          href="/avatar-studio"
          className="ml-2 bg-white text-black text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full hover:bg-drip-coral hover:text-white transition-colors flex-shrink-0"
        >
          Try Now
        </Link>
      </div>

      {/* ── BREADCRUMB ── */}
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 pt-6 pb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
        <Link href="/" className="hover:text-black transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-black">{label}</span>
      </div>

      {/* ── HERO STRIP ── */}
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 pb-8 pt-2">
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-gray-900 leading-[0.9]">
          {label}
        </h1>
        <p className="text-gray-500 text-sm mt-3 font-medium">{allProducts.length} styles available</p>
      </div>

      {/* ── SECTION FILTER TABS ── */}
      <div className="sticky top-[56px] z-40 bg-white/95 backdrop-blur border-y border-gray-100 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 flex items-center gap-2 overflow-x-auto hide-scrollbar py-3">
          {['All', ...sections].map((sec) => (
            <button
              key={sec}
              onClick={() => setActiveSection(sec)}
              className={`flex-shrink-0 px-5 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                activeSection === sec
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {sec}
            </button>
          ))}
          
          {/* View Mode Toggle: Grid vs 3D Rail */}
          <div className="ml-auto flex-shrink-0 flex items-center gap-1.5 p-1 bg-gray-100 rounded-full border border-gray-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'grid' ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-black'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              onClick={() => setViewMode('rail')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'rail' ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-black'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-drip-coral" />
              <span>3D Rail</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── 3D RAIL VIEW OR PRODUCT GRID ── */}
      {viewMode === 'rail' ? (
        <div className="py-8 border-b border-[#e4e4e4]">
          <WardrobeRail
            title={`${label} on the Chrome Rail`}
            subtitle={`Slide along the boutique rail to inspect ${displayedProducts.length} silhouettes in 3D hanging perspective.`}
            badgeText="3D CLOTHES RAIL • LIVE ATELIER RACK"
            items={displayedProducts.map((p) => ({
              id: p.id,
              name: p.name,
              brand: p.brand,
              price: p.priceNumber || 3999,
              image: p.image,
              category: p.subcategory || 'Atelier',
              fabric: p.material || 'Organic Heavyweight Cotton',
              fit: p.fit || 'Relaxed Box Cut',
              sizes: p.sizes || ['S', 'M', 'L', 'XL'],
            }))}
          />
        </div>
      ) : (
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-10">
          {activeSection === 'All' ? (
            sections.map((sec) => {
              const sectionProducts = allProducts.filter(
                (p) => (p.subcategory ?? '').toLowerCase() === sec.toLowerCase()
              );
              if (sectionProducts.length === 0) return null;

              return (
                <div key={sec} className="mb-16">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-[0.35em] text-gray-400 mb-1">
                        {label}
                      </span>
                      <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-gray-900">
                        {sec}
                      </h2>
                    </div>
                    <button
                      onClick={() => setActiveSection(sec)}
                      className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-black flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      View All <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
                    {sectionProducts.map((p) => (
                      <ProductCard key={p.id} product={p} onTryOn={(chosen) => setTryOnProduct(chosen)} />
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.35em] text-gray-400 mb-1">
                    {label}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-gray-900">
                    {activeSection}
                  </h2>
                </div>
                <span className="text-[11px] font-bold text-gray-400">{displayedProducts.length} items</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
                {displayedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} onTryOn={(chosen) => setTryOnProduct(chosen)} />
                ))}
              </div>
              {displayedProducts.length === 0 && (
                <div className="text-center py-24 text-gray-400">
                  <p className="text-xl font-black uppercase">No products in this section yet</p>
                  <p className="text-sm mt-2">Check back soon or explore another category</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── AI FITTING ROOM CTA ── */}
      <section className="bg-gray-950 text-white py-20 px-5 text-center">
        <Sparkles className="w-8 h-8 text-yellow-400 mx-auto mb-4 animate-pulse" />
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-4">
          AI FITTING ROOM
        </h2>
        <p className="text-gray-400 max-w-md mx-auto text-sm font-medium mb-8 leading-relaxed">
          Upload your photo and virtually try on any item from our collection — instantly, no guessing required.
        </p>
        <Link
          href="/avatar-studio"
          className="inline-block bg-white text-black px-10 py-4 text-xs font-black uppercase tracking-widest rounded-full hover:bg-drip-coral hover:text-white transition-all shadow-xl"
        >
          Launch Virtual Fitting
        </Link>
      </section>

      <Footer />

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
    </main>
  );
}

export default function CollectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center text-xs font-mono uppercase tracking-widest text-gray-400">Loading Collection...</div>}>
      <CollectionPageInner />
    </Suspense>
  );
}
