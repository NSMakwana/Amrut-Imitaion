import React from 'react';
import { Gem, Shield, Store, MessageCircle, Sparkles } from 'lucide-react';

export default function Navbar({ isAdmin, setIsAdmin, whatsappNumber, shopName }) {
  return (
    <header className="sticky top-0 z-40 bg-velvet-900/90 backdrop-blur-md border-b border-gold-500/20 px-4 lg:px-8 py-3.5 shadow-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gold-700 via-gold-400 to-gold-200 p-0.5 shadow-lg shadow-gold-500/10">
            <div className="w-full h-full bg-velvet-900 rounded-full flex items-center justify-center">
              <Gem className="w-5 h-5 text-gold-400" />
            </div>
          </div>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-gold-gradient">
              {shopName || "Amrut Imitation"}
            </h1>
            <p className="text-[10px] text-amber-200/60 uppercase tracking-widest font-medium flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-gold-400" /> Premium Imitation Jewelry Showcase
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Quick WhatsApp Contact info */}
          <a
            href={`https://wa.me/${(whatsappNumber || '919876543210').replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-600/30 transition"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp Seller</span>
          </a>

          {/* Admin / Customer Toggle Button */}
          <button
            onClick={() => setIsAdmin(!isAdmin)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition shadow-lg ${
              isAdmin
                ? "bg-gradient-to-r from-amber-600 to-gold-600 text-velvet-900 shadow-gold-500/20 hover:brightness-110"
                : "bg-velvet-800 text-amber-200 border border-gold-500/30 hover:border-gold-400"
            }`}
          >
            {isAdmin ? (
              <>
                <Store className="w-4 h-4" />
                <span>Customer View</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 text-gold-400" />
                <span>Seller Admin</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
