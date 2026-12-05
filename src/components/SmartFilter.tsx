'use client';

import { X, Check } from 'lucide-react';

const COLORS = [
  { id: 'black', hex: '#000000' }, { id: 'white', hex: '#FFFFFF', border: true },
  { id: 'navy', hex: '#1A1A2E' }, { id: 'grey', hex: '#808080' },
  { id: 'olive', hex: '#556B2F' }, { id: 'blue', hex: '#2563EB' },
  { id: 'beige', hex: '#F5F5DC', border: true }, { id: 'brown', hex: '#78350F' },
];

const SIZES = ['S', 'M', 'L', 'XL', '30', '32', '34', '41', '42'];

export interface FilterCriteria {
  colors: string[];
  sizes: string[];
  maxPrice: number;
}

interface SmartFilterProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterCriteria;
  onChange: (next: FilterCriteria) => void;
  resultCount: number;
}

export default function SmartFilter({ isOpen, onClose, filters, onChange, resultCount }: SmartFilterProps) {
  const toggleColor = (id: string) => {
    const next = filters.colors.includes(id)
      ? filters.colors.filter((c) => c !== id)
      : [...filters.colors, id];
    onChange({ ...filters, colors: next });
  };

  const toggleSize = (size: string) => {
    const next = filters.sizes.includes(size)
      ? filters.sizes.filter((s) => s !== size)
      : [...filters.sizes, size];
    onChange({ ...filters, sizes: next });
  };

  const clearAll = () => {
    onChange({ colors: [], sizes: [], maxPrice: 10000 });
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40 z-50 transition-opacity" onClick={onClose} />
      
      {/* Bottom Sheet Modal */}
      <div className="fixed bottom-0 left-0 w-full h-[85vh] md:h-[75vh] md:max-w-md md:left-auto md:right-0 bg-white rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none z-50 flex flex-col shadow-2xl transform transition-transform overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-drip-grey">
          <h2 className="text-xl font-display font-bold text-drip-dark">Filters</h2>
          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={clearAll}
              className="text-sm font-semibold text-drip-coral uppercase tracking-wide cursor-pointer hover:underline"
            >
              Clear All
            </button>
            <button onClick={onClose} className="p-2 hover:bg-drip-grey rounded-full transition-colors text-drip-dark cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-grow overflow-y-auto p-6 space-y-8">
          
          {/* Colors Filter */}
          <section>
            <h3 className="text-sm font-semibold text-drip-dark mb-4 uppercase tracking-wider">Color</h3>
            <div className="grid grid-cols-6 gap-3">
              {COLORS.map((c) => {
                const isSelected = filters.colors.includes(c.id);
                return (
                  <button 
                    key={c.id} 
                    type="button"
                    onClick={() => toggleColor(c.id)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform cursor-pointer ${c.border ? 'border border-gray-200' : ''} ${isSelected ? 'ring-2 ring-offset-2 ring-drip-navy scale-110' : 'hover:scale-105'}`}
                    style={{ backgroundColor: c.hex }}
                    aria-label={`Color ${c.id}`}
                  >
                    {isSelected && <Check className={`w-4 h-4 ${c.id === 'white' || c.id === 'beige' ? 'text-drip-dark' : 'text-white'}`} />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Size Filter */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-drip-dark uppercase tracking-wider">Size</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {SIZES.map((size) => {
                const isSelected = filters.sizes.includes(size);
                return (
                  <button 
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`h-12 border rounded-drip-input font-medium transition-colors cursor-pointer ${isSelected ? 'bg-drip-navy text-white border-transparent' : 'border-drip-grey text-drip-dark hover:border-drip-dark hover:bg-gray-50'}`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-drip-muted mt-2">Filter sizes available across tops, denim, and footwear.</p>
          </section>

          {/* Price Range */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-drip-dark uppercase tracking-wider">Max Price</h3>
              <span className="text-sm font-black font-mono text-drip-dark">₹{filters.maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={1000}
              max={10000}
              step={500}
              value={filters.maxPrice}
              onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
              className="w-full accent-black cursor-pointer"
            />
            <div className="flex items-center justify-between mt-2 text-xs text-gray-400 font-mono">
              <span>₹1,000</span>
              <span>₹10,000+</span>
            </div>
          </section>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-drip-grey bg-white">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-drip-coral text-white py-4 rounded-drip-btn font-semibold tracking-widest uppercase hover:bg-opacity-90 transition-opacity flex justify-center items-center cursor-pointer"
          >
            View {resultCount} Results
          </button>
        </div>
      </div>
    </>
  );
}
