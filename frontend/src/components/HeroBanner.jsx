import React from 'react';
import { Search, Sparkles } from 'lucide-react';

export default function HeroBanner({ search, setSearch, settings }) {
  const bannerText = settings?.hero_banner_text || 'Explore Kundan, CZ & Temple Imitation Collections';

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-velvet-800 to-velvet-900 border-b border-gold-500/10 py-10 px-4 sm:px-8">
      {/* Background Decorative glow */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-gold-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-24 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-amber-300 text-xs font-semibold tracking-wider uppercase animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-gold-400" /> Exclusive New Arrivals Stock
        </div>

        <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
          {bannerText.includes(' ') ? (
            <>
              {bannerText.split(' ').slice(0, -2).join(' ')}{' '}
              <span className="text-gold-gradient">{bannerText.split(' ').slice(-2).join(' ')}</span>
            </>
          ) : (
            <span className="text-gold-gradient">{bannerText}</span>
          )}
        </h2>

        <p className="text-amber-100/70 text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
          Browse our latest bridal sets, bangles, and jhumkas. Click <span className="text-emerald-400 font-medium">"Buy on WhatsApp"</span> to directly inquire, ask price, or order via WhatsApp!
        </p>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto relative pt-2">
          <div className="relative flex items-center">
            <Search className="absolute left-4 w-5 h-5 text-gold-400/70 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search necklaces, bangles, bridal sets..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-velvet-900/90 border border-gold-500/30 text-amber-50 placeholder-amber-200/40 text-sm focus:outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20 transition shadow-2xl"
            />
          </div>
        </div>

        {/* 3 Step Process Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 text-left max-w-3xl mx-auto">
          <div className="p-3.5 rounded-xl bg-velvet-800/60 border border-gold-500/10 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-gold-500/20 text-gold-300 flex items-center justify-center font-bold text-xs shrink-0">1</div>
            <div>
              <h4 className="text-xs font-semibold text-amber-200">Browse Catalog</h4>
              <p className="text-[11px] text-amber-100/60">View latest photos, price, and stock status.</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-velvet-800/60 border border-gold-500/10 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 font-bold text-xs">2</div>
            <div>
              <h4 className="text-xs font-semibold text-emerald-300">Click Buy on WhatsApp</h4>
              <p className="text-[11px] text-amber-100/60">Sends auto message with item title & photo link.</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-velvet-800/60 border border-gold-500/10 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0 font-bold text-xs">3</div>
            <div>
              <h4 className="text-xs font-semibold text-amber-200">Confirm & Delivery</h4>
              <p className="text-[11px] text-amber-100/60">Send address for courier or pick up manually!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
