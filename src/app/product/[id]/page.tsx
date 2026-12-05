'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { 
  Share2, 
  Heart, 
  Star, 
  CheckCircle2, 
  Ruler, 
  Truck, 
  ShieldCheck, 
  Sparkles, 
  Box, 
  Eye,
  X
} from 'lucide-react';
import AIFittingRoomModal from '@/components/AIFittingRoomModal';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { useCartStore } from '@/store/cart';
import { useStyleDNAStore } from '@/store/styleDNA';
import { useProductStore } from '@/store/products';
import { useUserStore } from '@/store/user';

const COLOR_HEX_MAP: Record<string, string> = {
  white: '#FFFFFF',
  black: '#1A1A1A',
  navy: '#1A1A2E',
  blue: '#0055A4',
  'light blue': '#ADD8E6',
  red: '#FF4D4D',
  green: '#1DB954',
  'sage green': '#9CAF88',
  'sage': '#9CAF88',
  olive: '#556B2F',
  'olive drab': '#6B8E23',
  khaki: '#C3B091',
  'desert khaki': '#C3B091',
  sand: '#E6D7C3',
  'soft sand': '#E6D7C3',
  tan: '#D2B48C',
  'desert tan': '#D2B48C',
  charcoal: '#4A5568',
  taupe: '#B38F75',
  cream: '#FFFDD0',
  indigo: '#4B0082',
  'dark wash': '#1A202C',
  'light wash': '#718096',
  'medium wash': '#4A5568',
  'garden floral': '#FBBF24',
  'peach blush': '#FCA5A5',
  'mint green': '#A7F3D0',
  cocoa: '#78350F',
  burgundy: '#800020',
  mocca: '#8B5A2B',
  amber: '#FFBF00',
};

const getHexColor = (colorName: string): string => {
  const clean = colorName.toLowerCase().trim();
  return COLOR_HEX_MAP[clean] || '#A0AEC0'; // default gray
};

export default function ProductDetail() {
  const router = useRouter();
  const params = useParams();
  const id = (params?.id as string) || 'm1';
  
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { products } = useProductStore();
  
  // Find exact product from dataset once mounted
  const matchedProduct = isMounted ? products.find(p => p.id === id) : products.find(p => p.id === id);
  const product = matchedProduct || products[0];

  const { addItem } = useCartStore();
  const { dna } = useStyleDNAStore();
  const { wishlistIds, toggleWishlist } = useUserStore();
  const isWished = matchedProduct ? wishlistIds.includes(matchedProduct.id) : false;

  const colors = product.colors || ['Default'];
  const sizes = product.sizes || ['One Size'];

  const mappedColors = colors.map(c => ({
    name: c,
    hex: getHexColor(c)
  }));

  const isInStock = (product.stock ?? 10) > 0;
  const mappedSizes = sizes.map((s) => ({
    val: s,
    available: isInStock
  }));

  const [selectedColor, setSelectedColor] = useState(mappedColors[0]);
  const [selectedSize, setSelectedSize] = useState<string | null>(sizes[0] || null);
  const [showAIFit, setShowAIFit] = useState(false);
  const [tryOnModalProduct, setTryOnModalProduct] = useState<any>(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showFabricViewer, setShowFabricViewer] = useState(false);
  const [fabricTilt, setFabricTilt] = useState({ x: 0, y: 0 });
  const [cartAdded, setCartAdded] = useState(false);

  // Dynamic AI Size recommendation logic
  const [recommendedSize, setRecommendedSize] = useState(sizes[0]);

  // Sync state when product ID changes
  useEffect(() => {
    const updatedColors = (product.colors || ['Default']).map(c => ({
      name: c,
      hex: getHexColor(c)
    }));
    setSelectedColor(updatedColors[0]);
    
    const updatedSizes = product.sizes || ['One Size'];
    if (dna.completedOnboarding && dna.height) {
      if (updatedSizes.length > 1) {
        if (dna.height >= 180) {
          setRecommendedSize(updatedSizes[Math.min(updatedSizes.length - 1, 3)]);
        } else if (dna.height < 170) {
          setRecommendedSize(updatedSizes[0]);
        } else {
          setRecommendedSize(updatedSizes[Math.min(updatedSizes.length - 1, 1)]);
        }
      } else {
        setRecommendedSize(updatedSizes[0]);
      }
    } else {
      setRecommendedSize(updatedSizes[0]);
    }
  }, [id, product, dna]);

  // Pre-select recommended size if DNA is loaded
  useEffect(() => {
    if (dna.completedOnboarding) {
      setSelectedSize(recommendedSize);
    }
  }, [dna, recommendedSize]);

  // Calculate discount percentage
  const hasDiscount = !!product.originalPrice && !!product.originalPriceNumber && !!product.priceNumber;
  const discountPercent = hasDiscount 
    ? Math.round(((product.originalPriceNumber! - product.priceNumber) / product.originalPriceNumber!) * 100)
    : 0;

  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  // Dynamic cross sells
  const crossSells = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 5);

  const handleAddToBag = () => {
    addItem({
      id: `${product.id}-${selectedSize || 'OneSize'}-${selectedColor.name}`,
      productId: product.id,
      brand: product.brand,
      name: product.name,
      price: product.priceNumber,
      originalPrice: product.originalPriceNumber,
      size: selectedSize || 'One Size',
      color: selectedColor.name,
      qty: 1,
      image: images[0],
      inStock: (product.stock ?? 10) > 0
    });
    
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 3000);
  };

  if (isMounted && !matchedProduct) {
    return (
      <main className="min-h-screen bg-white flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gray-400 mb-3">404 • CATALOG LOOKUP</span>
          <h1 className="text-3xl font-display font-bold text-black mb-3">Product Not Found</h1>
          <p className="text-xs text-gray-500 max-w-md mb-8">
            This item is no longer listed in the active catalog or the link is invalid.
          </p>
          <div className="flex gap-3">
            <Link href="/" className="px-6 py-3 bg-black text-white text-xs font-black uppercase tracking-widest rounded-full hover:bg-drip-coral transition-colors">
              Return Home
            </Link>
            <Link href="/collections/mens" className="px-6 py-3 border border-gray-200 text-gray-700 text-xs font-black uppercase tracking-widest rounded-full hover:border-black transition-colors">
              Explore Collections
            </Link>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white pb-32 font-sans">
      <Navbar />

      <div className="max-w-[1440px] mx-auto px-4 md:px-12 pt-8 flex flex-col lg:flex-row gap-12">
        
        {/* Gallery Section */}
        <div className="flex-grow max-w-[700px] mx-auto w-full lg:sticky lg:top-28 h-fit">
           <div className="flex flex-col gap-6">
              {images.map((img, i) => (
                <div key={i} className="relative aspect-[3/4] max-h-[650px] bg-gray-50 overflow-hidden rounded-2xl border border-gray-100 shadow-xs">
                   <Image src={img} alt={`${product.name} view ${i + 1}`} fill className="object-cover mix-blend-multiply opacity-95 hover:scale-102 transition-transform duration-700" priority={i === 0} />
                </div>
              ))}
           </div>
        </div>

        {/* Product Details Section */}
        <div className="lg:w-[450px] shrink-0">
           <div className="sticky top-28">
              <div className="mb-8">
                <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">{product.brand}</h2>
                <h1 className="text-3xl font-display font-bold text-black mb-4">{product.name}</h1>
                
                <div className="flex items-center space-x-4 mb-4">
                  <span className="text-3xl font-black text-black">{product.price}</span>
                  {product.originalPrice && (
                    <span className="text-lg text-gray-400 line-through font-medium">{product.originalPrice}</span>
                  )}
                  {hasDiscount && (
                    <span className="text-[10px] font-bold text-drip-coral bg-drip-coral/5 px-2 py-1 rounded tracking-widest uppercase">{discountPercent}% OFF</span>
                  )}
                </div>

                <div className="flex items-center space-x-2 text-xs font-bold text-gray-800 mb-4">
                  <div className="flex text-black">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(Number(product.rating || 4.5)) ? 'fill-current' : ''}`} />
                    ))}
                  </div>
                  <span className="underline cursor-pointer">{product.rating} | {product.reviews} Reviews</span>
                </div>
                
                {/* Scarcity Messaging */}
                <div className="inline-flex items-center space-x-2 bg-red-50 text-red-600 px-3 py-1.5 border border-red-100 rounded-lg">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span className="text-[9px] font-black uppercase tracking-widest">Only {product.stock ?? 4} left in stock!</span>
                </div>
              </div>

              {/* Selection Options */}
              <div className="space-y-8">
                {/* Color */}
                <div>
                   <h3 className="text-[10px] font-black tracking-widest uppercase mb-3 text-gray-400">Color Variant: <span className="text-black ml-2 font-bold">{selectedColor?.name || 'Default'}</span></h3>
                   <div className="flex space-x-3">
                      {mappedColors.map(color => (
                        <button 
                          key={color.name}
                          onClick={() => setSelectedColor(color)}
                          className={`w-10 h-10 rounded-full border border-gray-150 flex items-center justify-center p-0.5 transition-all ${selectedColor?.name === color.name ? 'ring-2 ring-black' : ''}`}
                        >
                          <div className="w-full h-full rounded-full border border-gray-100 shadow-inner" style={{ backgroundColor: color.hex }}></div>
                        </button>
                      ))}
                   </div>
                </div>

                {/* Size */}
                <div>
                   <div className="flex justify-between items-center mb-4">
                      <h3 className="text-[10px] font-black tracking-widest uppercase text-gray-400">Select Size</h3>
                      <button
                        type="button"
                        onClick={() => setShowSizeGuide(true)}
                        className="text-[9px] font-bold text-[#0055A4] flex items-center underline tracking-widest uppercase cursor-pointer"
                      >
                         <Ruler className="w-3.5 h-3.5 mr-1" /> Size Guide
                      </button>
                   </div>
                   <div className="grid grid-cols-4 gap-2">
                      {mappedSizes.map(size => (
                        <button 
                          key={size.val}
                          disabled={!size.available}
                          onClick={() => setSelectedSize(size.val)}
                          className={`h-11 border text-xs font-bold transition-all uppercase tracking-widest rounded-xl ${!size.available ? 'opacity-30 line-through bg-gray-50' : selectedSize === size.val ? 'bg-black text-white border-black shadow-md' : 'border-gray-200 hover:border-black'}`}
                        >
                          {size.val}
                        </button>
                      ))}
                   </div>
                </div>

                {/* Personalized AI Recommendation Overlay */}
                <div className="p-4 bg-[#F0F7FF] border border-blue-100 rounded-2xl flex items-start space-x-4 shadow-xs">
                   <Sparkles className="w-5 h-5 text-[#0055A4] shrink-0 mt-0.5 animate-pulse" />
                   <div>
                      <h4 className="text-[9px] font-black uppercase text-[#0055A4] tracking-widest mb-1">DRIP AI Styling Advice</h4>
                      {dna.completedOnboarding ? (
                        <p className="text-xs font-semibold text-[#1A1A2E] leading-relaxed">
                          Based on your <strong className="font-bold uppercase text-drip-coral">{dna.bodyShape}</strong> shape and <strong className="font-bold">{dna.height}cm</strong> height, we mathematically recommend <span className="underline font-black text-[#0055A4]">{recommendedSize}</span> as the ultimate flattering drape for your frame.
                        </p>
                      ) : (
                        <p className="text-xs font-semibold text-[#1A1A2E] leading-relaxed">
                          Uncover secure, personalized fit matching. <Link href="/profile/style-dna" className="text-[#0055A4] font-black underline">Scan Style DNA Now</Link>
                        </p>
                      )}
                   </div>
                </div>

                {/* Main Action Buttons */}
                <div className="flex gap-3 pt-4">
                   <button 
                     onClick={handleAddToBag}
                     className={`flex-grow py-4 text-xs font-black tracking-widest uppercase transition-all rounded-2xl shadow-lg cursor-pointer ${
                       cartAdded ? 'bg-drip-green text-white' : 'bg-black text-white hover:bg-gray-800'
                     }`}
                   >
                     {cartAdded ? 'Added to Bag!' : 'Add to Bag'}
                   </button>
                   <button
                     type="button"
                     onClick={() => toggleWishlist(product.id)}
                     aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                     className={`w-14 border flex items-center justify-center hover:bg-gray-50 transition-colors rounded-2xl cursor-pointer ${
                       isWished ? 'border-drip-coral bg-drip-coral/5' : 'border-gray-200'
                     }`}
                   >
                      <Heart className={`w-5 h-5 ${isWished ? 'text-drip-coral fill-drip-coral' : 'text-gray-400 hover:text-drip-coral'}`} />
                   </button>
                </div>

                {/* Secondary Discovery Button */}
                <button 
                  onClick={() => setShowAIFit(true)}
                  className="w-full py-4 border border-black text-black text-xs font-black tracking-widest uppercase hover:bg-black hover:text-white transition-all flex items-center justify-center space-x-2.5 rounded-2xl"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Virtual Try-On</span>
                </button>
              </div>

            </div>
         </div>
      </div>

      {/* Remaining Info Section (Full-width below the split) */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-12 mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-100 pt-16 font-sans">
        {/* Materials & Construction */}
        <div className="p-6 border border-gray-100 rounded-2xl bg-gray-50/50">
           <h5 className="text-[11px] font-black text-black uppercase tracking-widest mb-4 flex items-center space-x-2">
             <Box className="w-4 h-4 text-drip-coral" /> <span>Materials & Details</span>
           </h5>
           <ul className="text-xs text-gray-500 font-medium space-y-2.5 leading-relaxed">
              <li>• Material: {product.material || 'Premium Fabrics'}</li>
              <li>• Fit Type: {product.fit || 'Regular fit'}</li>
              <li>• Curated Tags: {product.tags?.join(', ') || 'Premium curation'}</li>
              <li>• Double needle stitching for long-lasting durability</li>
              <li>• Premium dust bag and special packaging included</li>
           </ul>
           <button
              type="button"
              onClick={() => setShowFabricViewer(true)}
              className="w-full mt-6 py-3 bg-white border border-gray-200 text-[10px] font-black uppercase tracking-widest hover:border-black transition-colors flex items-center justify-center space-x-2 shadow-sm rounded-xl cursor-pointer"
           >
              <Eye className="w-4 h-4 text-drip-coral" />
              <span>Open 3D Fabric Viewer</span>
           </button>
        </div>

        {/* Delivery & Authentication */}
        <div className="space-y-6">
           <div className="flex items-start space-x-4 p-5 border border-gray-100 rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <Truck className="w-6 h-6 text-drip-coral shrink-0 mt-0.5" />
              <div>
                 <h5 className="text-[11px] font-bold text-black uppercase tracking-widest mb-1">Free Express Shipping</h5>
                 <p className="text-[10px] text-gray-400 font-medium leading-relaxed">Delivered within 48 hours for Elite Members. Standard shipping 3-5 business days.</p>
              </div>
           </div>
           <div className="flex items-start space-x-4 p-5 border border-gray-100 rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <ShieldCheck className="w-6 h-6 text-drip-coral shrink-0 mt-0.5" />
              <div>
                 <h5 className="text-[11px] font-bold text-black uppercase tracking-widest mb-1">Authenticity Shield</h5>
                 <p className="text-[10px] text-gray-400 font-medium leading-relaxed">Authenticity certificate included with every purchase. Checked by in-house fashion curators.</p>
              </div>
           </div>
        </div>

        {/* FAQs */}
        <div className="p-6 border border-gray-100 rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
           <h5 className="text-[11px] font-black text-black uppercase tracking-widest mb-4">Product FAQs</h5>
           <div className="text-xs text-gray-500 font-medium space-y-4">
              <div>
                 <strong className="text-black block mb-1 text-[10px] uppercase tracking-wider font-bold">How does the sizing run?</strong>
                 <p className="leading-relaxed">This brand runs true to size. If you are in between sizes, consult your Style DNA recommendation.</p>
              </div>
              <div>
                 <strong className="text-black block mb-1 text-[10px] uppercase tracking-wider font-bold">How do I care for this garment?</strong>
                 <p className="leading-relaxed">We recommend washing in cold water with similar colors and hanging to dry. Dry clean optional.</p>
              </div>
           </div>
        </div>
      </div>

      {/* Coordinating Pieces from Website Catalog */}
      <section className="border-t border-[#e4e4e4] mt-20 pt-16 pb-20 bg-white">
        <div className="max-w-[1400px] mx-auto px-5 md:px-12">
          <div className="mb-10 text-center">
            <span className="block text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500 mb-2">Curated Pairing</span>
            <h3 className="text-2xl md:text-3xl font-black uppercase tracking-[0.1em] text-gray-900">Complete The Look</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {products
              .filter(p => p.id !== product.id && (p.category === product.category || p.subcategory === product.subcategory))
              .slice(0, 4)
              .map(rel => (
                <ProductCard key={rel.id} product={rel} onTryOn={(chosen) => setTryOnModalProduct(chosen)} />
              ))}
          </div>
        </div>
      </section>

      <Footer />

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowSizeGuide(false)}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-gray-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">{product.subcategory} Chart</span>
                <h3 className="text-lg font-black uppercase tracking-tight text-black">Atelier Size Guide</h3>
              </div>
              <button type="button" onClick={() => setShowSizeGuide(false)} className="p-2 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-[10px] text-gray-400 uppercase">
                  <th className="py-2">Size</th>
                  <th className="py-2">Chest / Waist</th>
                  <th className="py-2">Shoulder / Inseam</th>
                  <th className="py-2">Recommended Height</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                <tr><td className="py-2.5 font-bold">S / 30</td><td>38&quot; / 30&quot;</td><td>17.5&quot; / 30&quot;</td><td>165 - 172 cm</td></tr>
                <tr><td className="py-2.5 font-bold">M / 32</td><td>40&quot; / 32&quot;</td><td>18.2&quot; / 31&quot;</td><td>173 - 179 cm</td></tr>
                <tr><td className="py-2.5 font-bold">L / 34</td><td>42&quot; / 34&quot;</td><td>19.0&quot; / 32&quot;</td><td>180 - 186 cm</td></tr>
                <tr><td className="py-2.5 font-bold">XL / 36</td><td>44&quot; / 36&quot;</td><td>19.8&quot; / 32.5&quot;</td><td>187+ cm</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Interactive 3D Fabric Viewer Modal */}
      {showFabricViewer && (
        <div className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setShowFabricViewer(false)}>
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6" onClick={(e) => e.stopPropagation()}>
            <div
              className="aspect-[3/4] bg-gray-50 rounded-2xl relative overflow-hidden border border-gray-100 flex items-center justify-center cursor-crosshair"
              style={{ perspective: '900px' }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
                const y = ((e.clientY - rect.top) / rect.height - 0.5) * -18;
                setFabricTilt({ x, y });
              }}
              onMouseLeave={() => setFabricTilt({ x: 0, y: 0 })}
            >
              <div
                className="w-full h-full relative transition-transform duration-150 ease-out"
                style={{ transform: `rotateY(${fabricTilt.x}deg) rotateX(${fabricTilt.y}deg) scale(1.06)` }}
              >
                <Image src={images[0]} alt={product.name} fill className="object-contain p-4" />
              </div>
              <span className="absolute bottom-3 left-3 text-[9px] font-mono uppercase tracking-widest bg-black/80 text-white px-2.5 py-1 rounded-full">
                Move cursor to inspect 3D weave
              </span>
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-drip-coral">{product.brand}</span>
                    <h3 className="text-xl font-black uppercase text-black">{product.name}</h3>
                  </div>
                  <button type="button" onClick={() => setShowFabricViewer(false)} className="p-2 rounded-full hover:bg-gray-100">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-3 text-xs border-t border-gray-100 pt-4">
                  <div className="flex justify-between"><span className="text-gray-400 font-mono">MATERIAL</span><span className="font-bold text-black">{product.material || 'Heavyweight Cotton'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-400 font-mono">FIT SPEC</span><span className="font-bold text-black">{product.fit || 'Structured Cut'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-400 font-mono">STITCHING</span><span className="font-bold text-black">Dual-Needle Reinforced</span></div>
                  <div className="flex justify-between"><span className="text-gray-400 font-mono">STOCK</span><span className="font-bold text-emerald-700">{product.stock ?? 10} Units Available</span></div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowFabricViewer(false);
                  setShowAIFit(true);
                }}
                className="w-full mt-6 py-3.5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-drip-coral transition-colors cursor-pointer"
              >
                Try On This Garment
              </button>
            </div>
          </div>
        </div>
      )}

      {(showAIFit || tryOnModalProduct) && (
        <AIFittingRoomModal 
          isOpen={true} 
          onClose={() => { setShowAIFit(false); setTryOnModalProduct(null); }} 
          productImage={tryOnModalProduct ? tryOnModalProduct.image : images[0]} 
          productId={tryOnModalProduct ? tryOnModalProduct.id : product.id}
          brand={tryOnModalProduct ? tryOnModalProduct.brand : product.brand}
          name={tryOnModalProduct ? tryOnModalProduct.name : product.name}
          price={tryOnModalProduct ? tryOnModalProduct.priceNumber : product.priceNumber}
        />
      )}
    </main>
  );
}
