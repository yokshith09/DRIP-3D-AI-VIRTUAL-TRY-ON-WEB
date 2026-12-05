'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Heart, Plus, Minus, Tag, ShieldCheck, Check, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCartStore } from '@/store/cart';
import { useUserStore, STORE_COUPONS, calculateCouponDiscount } from '@/store/user';

export default function Cart() {
  const items = useCartStore((state) => state.items);
  const appliedCoupon = useCartStore((state) => state.appliedCoupon);
  const updateQty = useCartStore((state) => state.updateQty);
  const removeItem = useCartStore((state) => state.removeItem);
  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const addToWishlist = useUserStore((state) => state.addToWishlist);

  const [promoOpen, setPromoOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const itemTotal = items.reduce((sum, item) => sum + (item.inStock ? (item.originalPrice || item.price) * item.qty : 0), 0);
  const discount = items.reduce((sum, item) => sum + (item.inStock && item.originalPrice ? (item.originalPrice - item.price) * item.qty : 0), 0);
  const afterItemDiscount = itemTotal - discount;
  const couponDiscount = calculateCouponDiscount(afterItemDiscount, appliedCoupon);
  const total = Math.max(0, afterItemDiscount - couponDiscount);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleApplyCoupon = (codeRaw: string) => {
    const clean = codeRaw.trim().toUpperCase();
    if (!clean) return;
    const found = STORE_COUPONS.find((c) => c.code === clean);
    if (!found) {
      setCouponError('Invalid promo code. Try DRIP500, DRIP15, or DRIP10.');
      return;
    }
    if (found.minTotal && afterItemDiscount < found.minTotal) {
      setCouponError(`Minimum subtotal of ₹${found.minTotal.toLocaleString('en-IN')} required for ${clean}.`);
      return;
    }
    setCouponError('');
    applyCoupon(clean);
    setCouponInput('');
    showToast(`Applied code ${clean}!`);
  };

  const handleSaveForLater = (item: typeof items[0]) => {
    const prodId = item.productId || String(item.id);
    addToWishlist(prodId);
    removeItem(item.id);
    showToast(`Moved ${item.name} to Wishlist`);
  };

  return (
    <main className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <div className="flex-grow max-w-[1440px] mx-auto px-4 md:px-12 pt-10 pb-32 flex flex-col lg:flex-row gap-12 w-full">
        
        {/* Cart Items List */}
        <div className="flex-1">
           <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
              <h1 className="text-2xl font-display font-medium text-black italic">Shopping Bag ({items.length} Items)</h1>
              <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Free Shipping Active</span>
           </div>

          <div className="space-y-6">
            {items.map((item) => {
              const targetProductId = item.productId || item.id;
              return (
                <div key={item.id} className={`p-6 bg-white border border-gray-100 shadow-sm flex gap-6 relative ${!item.inStock ? 'opacity-50 grayscale' : ''}`}>
                  
                  {/* Image */}
                  <Link href={`/product/${targetProductId}`} className="w-32 h-44 bg-gray-50 rounded-sm relative shrink-0 overflow-hidden border border-gray-50 block">
                    <Image src={item.image} alt={item.name} fill className="object-cover mix-blend-multiply opacity-90" />
                    {!item.inStock && (
                      <div className="absolute inset-x-0 bottom-0 bg-black/60 backdrop-blur-sm p-1.5 flex items-center justify-center">
                        <span className="text-white text-[10px] font-black uppercase tracking-widest">OUT OF STOCK</span>
                      </div>
                    )}
                  </Link>

                  {/* Details */}
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-1">
                       <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">{item.brand}</h3>
                       <button onClick={() => removeItem(item.id)} className="text-gray-300 hover:text-drip-coral transition-colors cursor-pointer" aria-label="Remove item">
                          <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                    <Link href={`/product/${targetProductId}`} className="text-lg font-medium text-black hover:underline decoration-1 cursor-pointer">{item.name}</Link>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-2">Size: {item.size} | Color: {item.color}</p>
                    
                    <div className="mt-4 flex items-center space-x-3">
                       <span className="text-xl font-black text-black">₹{item.price.toLocaleString('en-IN')}</span>
                       {item.originalPrice && <span className="text-sm text-gray-400 line-through font-medium">₹{item.originalPrice.toLocaleString('en-IN')}</span>}
                    </div>

                    {/* Qty & Save */}
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-center border border-gray-200 rounded">
                        <button onClick={() => updateQty(item.id, item.qty - 1)} className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-black transition-colors cursor-pointer"><Minus className="w-3 h-3" /></button>
                        <span className="w-10 text-center text-xs font-black">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, item.qty + 1)} className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-black transition-colors cursor-pointer"><Plus className="w-3 h-3" /></button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSaveForLater(item)}
                        className="flex items-center text-[10px] font-black text-gray-400 hover:text-black transition-colors uppercase tracking-widest cursor-pointer"
                      >
                         <Heart className="w-3 h-3 mr-1.5" /> Save for later
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
            
            {items.length === 0 && (
              <div className="py-20 text-center">
                <p className="text-gray-500 mb-6 font-medium">Your shopping bag is empty.</p>
                <Link href="/" className="bg-black text-white px-8 py-3 text-xs font-black uppercase tracking-widest hover:bg-gray-800 transition-colors">
                  Continue Shopping
                </Link>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="mt-12 p-5 bg-[#F9F7EF] border border-[#F4EFC7] rounded-xl flex items-center space-x-4 shadow-sm">
              <ShieldCheck className="w-8 h-8 text-drip-gold shrink-0" />
              <div>
                 <h4 className="text-xs font-black text-black uppercase tracking-widest mb-1">DRIP SECURE & AUTHENTIC</h4>
                 <p className="text-[11px] font-medium text-gray-500 leading-relaxed">
                    Every item in your bag is verified for quality and authenticity by our in-house experts before shipment.
                 </p>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:w-[400px]">
           <div className="sticky top-28 space-y-6">
              
              {/* Promo Tool */}
              <div className="bg-white border border-gray-100 shadow-sm">
                <button
                  type="button"
                  onClick={() => setPromoOpen(!promoOpen)}
                  className="w-full p-5 flex items-center justify-between group cursor-pointer hover:bg-gray-50 transition-all"
                >
                  <div className="flex items-center text-black">
                    <Tag className="w-5 h-5 mr-3 text-drip-coral" />
                    <span className="text-xs font-black uppercase tracking-widest">
                      {appliedCoupon ? `Coupon: ${appliedCoupon}` : 'Redeem Coupons / Points'}
                    </span>
                  </div>
                  <div className="w-5 h-5 flex items-center justify-center group-hover:text-black text-gray-400">
                    {promoOpen ? '↑' : '↓'}
                  </div>
                </button>

                {promoOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-100 space-y-3">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleApplyCoupon(couponInput);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter DRIP500 or DRIP15"
                        className="flex-1 border border-gray-200 px-3 py-2 text-xs font-mono uppercase outline-none focus:border-black"
                      />
                      <button type="submit" className="bg-black text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest hover:bg-drip-coral transition-colors cursor-pointer">
                        Apply
                      </button>
                    </form>
                    {couponError && <p className="text-[10px] text-red-500 font-bold">{couponError}</p>}
                    <div className="flex flex-wrap gap-1.5">
                      {STORE_COUPONS.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApplyCoupon(c.code)}
                          className="text-[9px] font-mono uppercase px-2 py-1 bg-gray-100 hover:bg-black hover:text-white transition-colors cursor-pointer"
                        >
                          {c.code}
                        </button>
                      ))}
                      {appliedCoupon && (
                        <button
                          type="button"
                          onClick={() => applyCoupon(null)}
                          className="text-[9px] font-mono uppercase px-2 py-1 bg-red-50 text-red-600 flex items-center gap-1 cursor-pointer"
                        >
                          Remove <X className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Breakdown */}
              <div className="p-8 bg-white border border-gray-100 shadow-sm">
                 <h3 className="text-xs font-black text-black uppercase tracking-[0.2em] border-b border-gray-100 pb-5 mb-5">Order Summary</h3>
                 
                 <div className="space-y-4 text-xs font-medium text-gray-500">
                    <div className="flex justify-between uppercase tracking-widest"><span>Item Total</span><span className="text-black font-bold">₹{itemTotal.toLocaleString('en-IN')}</span></div>
                    <div className="flex justify-between uppercase tracking-widest text-drip-coral"><span>Bag / Bundle Discount</span><span className="font-bold">-₹{discount.toLocaleString('en-IN')}</span></div>
                    {couponDiscount > 0 && (
                      <div className="flex justify-between uppercase tracking-widest text-emerald-600"><span>Coupon ({appliedCoupon})</span><span className="font-bold">-₹{couponDiscount.toLocaleString('en-IN')}</span></div>
                    )}
                    <div className="flex justify-between uppercase tracking-widest text-[#0055A4]"><span>Delivery</span><span className="font-black text-[10px]">FREE</span></div>
                 </div>

                 <div className="my-8 h-[1px] bg-gray-100"></div>

                 <div className="flex justify-between items-center mb-8">
                    <span className="text-xs font-black text-black uppercase tracking-[0.2em]">Total Payable</span>
                    <span className="text-2xl font-black text-black">₹{total.toLocaleString('en-IN')}</span>
                 </div>

                 <Link href="/checkout" className={`w-full bg-black text-white py-4 text-xs font-black tracking-[0.2em] uppercase hover:bg-gray-800 transition-all flex justify-center items-center shadow-xl ${items.length === 0 ? 'opacity-50 pointer-events-none' : ''}`}>
                    Proceed to Delivery
                 </Link>

                 <div className="mt-6 flex flex-col items-center text-center space-y-2">
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Portfolio Showcase Mode (No Real Charges)</p>
                 </div>
              </div>

           </div>
        </div>

      </div>

      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[130] bg-black text-white text-xs font-mono py-2.5 px-6 rounded-full shadow-2xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
      
      <Footer />
    </main>
  );
}
