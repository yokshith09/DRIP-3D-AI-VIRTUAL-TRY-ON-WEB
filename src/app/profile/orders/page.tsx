'use client';

import { useState } from 'react';
import { ChevronLeft, MapPin, Truck, RefreshCw, Check } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useUserStore, UserOrder } from '@/store/user';
import { useCartStore } from '@/store/cart';

export default function MyOrders() {
  const { orders } = useUserStore();
  const { addItem } = useCartStore();
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleBuyAgain = (order: UserOrder) => {
    order.items.forEach((item) => {
      const priceNum = parseInt(item.price.replace(/[^\d]/g, ''), 10) || 1999;
      addItem({
        id: `${item.id}-${item.size}`,
        productId: item.id,
        brand: item.brand,
        name: item.name,
        price: priceNum,
        size: item.size,
        color: item.color,
        qty: item.qty || 1,
        image: item.image,
        inStock: true,
      });
    });
    setToastMsg(`Added items from ${order.id} back to bag`);
    setTimeout(() => setToastMsg(null), 2500);
  };

  return (
    <main className="min-h-screen bg-gray-50 pb-32">
      <Navbar />

      <div className="max-w-[1000px] mx-auto px-4 pt-10">
        
        {/* Back Link */}
        <Link href="/profile" className="inline-flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black mb-6 transition-colors">
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Profile</span>
        </Link>

        <h1 className="text-3xl font-display font-medium italic text-black mb-10">My Orders</h1>

        <div className="space-y-10">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            return (
              <div key={order.id} className="bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
                
                {/* Order Header */}
                <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex space-x-8 text-xs font-semibold text-gray-500">
                    <div>
                      <span className="block text-[9px] font-bold uppercase tracking-widest text-gray-400">Order ID</span>
                      <span className="text-black font-black">{order.id}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold uppercase tracking-widest text-gray-400">Placed On</span>
                      <span className="text-black">{order.date}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold uppercase tracking-widest text-gray-400">Total</span>
                      <span className="text-black font-black">{order.total}</span>
                    </div>
                  </div>
                  <div className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 border rounded-full ${order.statusColor}`}>
                    {order.status}
                  </div>
                </div>

                {/* Order Tracking Timeline */}
                {order.status !== 'Delivered' && (
                  <div className="px-6 py-8 border-b border-gray-100 bg-white">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center space-x-2">
                      <Truck className="w-4 h-4 text-drip-coral" />
                      <span>Real-time Delivery Timeline</span>
                    </h4>
                    <div className="relative flex justify-between items-center max-w-xl mx-auto">
                      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-100 -translate-y-1/2 z-0"></div>
                      <div className="absolute top-1/2 left-0 h-0.5 bg-drip-coral -translate-y-1/2 z-0 transition-all" style={{ width: `${(order.step / 3) * 100}%` }}></div>
                      
                      {['Placed', 'Processing', 'Shipped', 'Delivered'].map((label, idx) => {
                        const isActive = idx <= order.step;
                        return (
                          <div key={label} className="relative z-10 flex flex-col items-center">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${isActive ? 'bg-drip-coral border-drip-coral text-white' : 'bg-white border-gray-200 text-gray-300'}`}>
                              <span className="text-[10px] font-black">{idx + 1}</span>
                            </div>
                            <span className={`text-[9px] font-black uppercase tracking-widest mt-2 ${isActive ? 'text-black' : 'text-gray-400'}`}>
                              {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Items List */}
                <div className="p-6 space-y-6">
                  {order.items.map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-gray-50 last:border-0 pb-6 last:pb-0">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-20 bg-gray-50 relative rounded-lg border border-gray-100 overflow-hidden shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-multiply" />
                        </div>
                        <div>
                          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{item.brand}</span>
                          <h3 className="text-sm font-semibold text-gray-900 leading-snug">{item.name}</h3>
                          <p className="text-[10px] text-gray-500 font-medium mt-1">Size: {item.size} | Color: {item.color}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6 w-full sm:w-auto justify-between sm:justify-end">
                        <span className="text-sm font-black text-black">{item.price}</span>
                        <div className="flex space-x-2">
                          <Link href={`/product/${item.id}`} className="px-4 py-2 border border-gray-200 text-[9px] font-black uppercase tracking-widest rounded-xl hover:border-black transition-colors">
                            View
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleBuyAgain(order)}
                            className="px-4 py-2 bg-black text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-gray-800 transition-colors cursor-pointer"
                          >
                            Buy Again
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Footer Details */}
                <div className="bg-gray-50/30 px-6 py-4 border-t border-gray-100 flex flex-wrap justify-between items-center text-xs font-semibold text-gray-500 gap-4">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="truncate max-w-md">Deliver to: {order.deliveryAddress}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                    className="flex items-center gap-1 text-drip-coral cursor-pointer hover:underline"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {isExpanded ? 'Hide Tracking' : 'Track Package'}
                    </span>
                  </button>
                </div>

                {isExpanded && (
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 text-xs space-y-2 font-mono text-gray-600">
                    <div className="flex justify-between"><span>Carrier</span><span className="text-black font-bold">DRIP Air Express</span></div>
                    <div className="flex justify-between"><span>Payment</span><span className="text-black font-bold">{order.paymentMethod}</span></div>
                    <div className="flex justify-between"><span>Latest Checkpoint</span><span className="text-emerald-700 font-bold">{order.status} • Sorting Hub</span></div>
                  </div>
                )}

              </div>
            );
          })}
        </div>

      </div>
      <Footer />

      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[130] bg-black text-white text-xs font-mono py-2.5 px-6 rounded-full shadow-2xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </main>
  );
}
