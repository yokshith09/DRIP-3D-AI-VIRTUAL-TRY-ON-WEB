'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, User, ShoppingBag, Menu, X, ArrowRight } from 'lucide-react';
import { useCartStore } from '../store/cart';
import { useProductStore } from '../store/products';

const NAV_LINKS = [
  { label: 'MEN', href: '/collections/mens' },
  { label: 'WOMEN', href: '/collections/womens' },
  { label: 'ACCESSORIES', href: '/collections/accessories' },
  { label: 'AI ATELIER', href: '/avatar-studio', badge: 'TRY-ON' },
  { label: 'MY LOCKER', href: '/profile/locker', badge: '3D' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const items = useCartStore((state) => state.items);
  const products = useProductStore((state) => state.products);
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery, products]);

  return (
    <div className="sticky top-0 z-[60] w-full flex flex-col">
      {/* Portfolio Showcase Disclaimer Alert Bar */}
      <div className="bg-[#7A0C16] text-[#FAF4EE] text-[9px] md:text-[10px] py-1.5 px-4 text-center font-bold uppercase tracking-wider flex items-center justify-center space-x-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#E94560] animate-ping shrink-0"></span>
        <span>
          Portfolio Showcase Prototype &bull; AI Try-On, AI Chat, and Locker Carts are fully functional &bull; Simulated Payments Active
        </span>
      </div>

      <header className={`transition-all duration-300 flex items-center justify-between px-5 md:px-10 h-[72px] bg-white/95 backdrop-blur-md ${scrolled ? 'shadow-md border-b border-gray-100' : 'border-b border-gray-100'}`}>
        <div className="flex items-center space-x-5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 hover:bg-gray-50 rounded-md lg:hidden cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="text-2xl font-display font-black tracking-tight text-drip-navy">
            DRIP
          </Link>
        </div>
        
        <nav className="hidden lg:flex items-center space-x-7">
          {NAV_LINKS.map((item) => (
            <Link 
              key={item.label} 
              href={item.href}
              className={`text-[13px] font-sans font-medium transition-colors flex items-center gap-1.5 ${
                item.badge
                  ? 'text-black font-semibold'
                  : 'text-gray-700 hover:text-black'
              }`}
            >
              {item.label}
              {item.badge && (
                <span className="text-[9px] bg-black text-white px-1.5 py-0.5 rounded tracking-widest uppercase font-mono">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>
        
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="p-2 hover:bg-gray-50 rounded-md cursor-pointer"
            aria-label="Search products"
          >
            <Search className="w-[18px] h-[18px] text-gray-500" />
          </button>
          <Link href="/profile" className="p-2 hover:bg-gray-50 rounded-md" aria-label="Account profile">
            <User className="w-[18px] h-[18px] text-gray-500" />
          </Link>
          <Link href="/cart" className="relative p-2 hover:bg-gray-50 rounded-md" aria-label="Shopping bag">
            <ShoppingBag className="w-[18px] h-[18px] text-gray-500" />
            {itemCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-drip-coral text-white text-[8px] rounded-full flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="w-72 max-w-[85vw] h-full bg-white p-6 flex flex-col justify-between shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-display font-black tracking-tight text-drip-navy">
                  DRIP
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-100"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col space-y-4">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2 text-sm font-bold uppercase tracking-widest text-gray-800 hover:text-drip-coral border-b border-gray-50"
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[9px] bg-black text-white px-2 py-0.5 rounded font-mono">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                ))}
                <Link
                  href="/category"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-sm font-bold uppercase tracking-widest text-gray-800 hover:text-drip-coral border-b border-gray-50"
                >
                  New Drops
                </Link>
                <Link
                  href="/shopper-ai"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-sm font-bold uppercase tracking-widest text-drip-coral border-b border-gray-50"
                >
                  AI Stylist Chat
                </Link>
                <Link
                  href="/profile/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-sm font-bold uppercase tracking-widest text-gray-800 hover:text-drip-coral"
                >
                  Wishlist
                </Link>
              </nav>
            </div>
            <Link
              href="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 bg-black text-white rounded-xl text-xs font-black uppercase tracking-widest text-center"
            >
              My Account
            </Link>
          </div>
        </div>
      )}

      {/* Search Overlay Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center p-4 pt-20" onClick={() => setSearchOpen(false)}>
          <div
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center px-5 py-4 border-b border-gray-100 gap-3">
              <Search className="w-5 h-5 text-gray-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shirts, denim, sneakers, brands..."
                className="flex-1 text-sm font-medium outline-none bg-transparent text-gray-900"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
              <div className="flex items-center justify-between px-2 pb-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  {searchQuery ? `Matches (${searchResults.length})` : 'Curated Highlights'}
                </span>
                <Link
                  href="/category"
                  onClick={() => setSearchOpen(false)}
                  className="text-[10px] font-bold uppercase tracking-wider text-black hover:underline flex items-center gap-1"
                >
                  Browse Full Catalog <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {searchResults.length === 0 ? (
                <div className="py-12 text-center text-xs text-gray-400 font-bold uppercase tracking-widest">
                  No catalog products matching &quot;{searchQuery}&quot;
                </div>
              ) : (
                searchResults.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.id}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-4 p-2.5 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
                  >
                    <div className="w-12 h-14 bg-gray-50 rounded-xl relative overflow-hidden shrink-0 border border-gray-100">
                      <Image src={p.image} alt={p.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 block">{p.brand}</span>
                      <p className="text-xs font-bold text-gray-900 truncate">{p.name}</p>
                      <span className="text-[10px] text-gray-400 uppercase font-mono">{p.subcategory}</span>
                    </div>
                    <span className="text-xs font-black font-mono text-black shrink-0">{p.price}</span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
