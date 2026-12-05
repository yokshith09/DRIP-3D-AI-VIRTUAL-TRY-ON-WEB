'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { useUserStore } from '@/store/user';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const { newsletterSubscribed, setNewsletterSubscribed } = useUserStore();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError('');
    setNewsletterSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-white py-12 px-5 md:px-12 border-t border-[#EDE9E3] mt-auto">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
          
          {/* Brand column */}
          <div className="lg:col-span-4">
            <Link href="/" className="text-2xl font-black tracking-tighter mb-4 block">DRIP</Link>
            <p className="text-gray-500 text-[13px] font-medium leading-relaxed mb-6 max-w-xs">
              The pinnacle of digital fashion and urban utility. Redefining style through AI and premium craftsmanship.
            </p>
            <div className="flex space-x-5">
              {[
                { name: 'Community Feed', href: '/feed' },
                { name: 'Style AI', href: '/shopper-ai' },
                { name: 'Runway', href: '/category' },
              ].map((s) => (
                <Link key={s.name} href={s.href} className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-black transition-all">{s.name}</Link>
              ))}
            </div>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-4">
            <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-900 mb-4">Join The Collective</h4>
            <p className="text-gray-500 text-[13px] font-medium mb-4">Early access. Exclusive drops. 100% Signal.</p>
            {newsletterSubscribed ? (
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
                <Check className="w-4 h-4" />
                <span>Subscribed to DRIP Drop Alerts!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-1.5">
                <div className="relative flex items-center">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full bg-gray-50 border-b-2 border-gray-100 py-2 pr-16 text-[13px] focus:outline-none focus:border-black transition-colors font-bold"
                  />
                  <button type="submit" className="absolute right-0 text-[10px] font-black uppercase tracking-widest hover:text-drip-coral transition-all cursor-pointer">Sign Up</button>
                </div>
                {emailError && <p className="text-[10px] text-red-500 font-semibold">{emailError}</p>}
              </form>
            )}
          </div>

          {/* Links columns */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-900 mb-4">Atelier & Closet</h4>
              <ul className="space-y-2">
                {[
                  { name: 'AI Virtual Fitting', href: '/avatar-studio' },
                  { name: 'My 3D Locker', href: '/profile/locker' },
                  { name: "Men's Collection", href: '/collections/mens' },
                  { name: "Women's Collection", href: '/collections/womens' },
                  { name: 'Accessories', href: '/collections/accessories' },
                ].map(link => (
                  <li key={link.name}><Link href={link.href} className="text-gray-500 text-[13px] hover:text-black transition-colors font-semibold">{link.name}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-900 mb-4">Support & Lab</h4>
              <ul className="space-y-2">
                {[
                  { name: 'Style DNA', href: '/profile/style-dna' },
                  { name: 'Shipping & Returns', href: '/profile/returns' },
                  { name: 'About Atelier', href: '/about' },
                  { name: 'Security & Auth', href: '/profile/security' },
                ].map(link => (
                  <li key={link.name}><Link href={link.href} className="text-gray-500 text-[13px] hover:text-black transition-colors font-semibold">{link.name}</Link></li>
                ))}
              </ul>
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em]">
            &copy; 2026 DRIP FASHION INC.
          </p>
          <div className="flex space-x-12">
            {[
              { label: 'Privacy', href: '/profile/security' },
              { label: 'Terms', href: '/about' },
              { label: 'Orders', href: '/profile/orders' },
            ].map(link => (
              <Link key={link.label} href={link.href} className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em] hover:text-black transition-colors">{link.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
