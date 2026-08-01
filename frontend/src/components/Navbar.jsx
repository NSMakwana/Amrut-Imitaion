import React from 'react';
import { Gem, MessageCircle, Heart, LogOut, LogIn, Sparkles } from 'lucide-react';
import { getImageUrl } from '../utils/helpers';

export default function Navbar({ user, wishlistCount, onLoginClick, onLogout, onWishlistClick, settings }) {
  const logoSrc = settings?.logo_url ? getImageUrl(settings.logo_url) : null;

  return (
    <header className="sticky top-0 z-40 bg-velvet-900/90 backdrop-blur-md border-b border-gold-500/20 px-4 lg:px-8 py-3.5 shadow-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gold-700 via-gold-400 to-gold-200 p-0.5 shadow-lg shadow-gold-500/10">
            <div className="w-full h-full bg-velvet-900 rounded-full flex items-center justify-center overflow-hidden">
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt={settings?.shop_name || 'Logo'}
                  className="w-full h-full object-cover rounded-full"
                  onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling?.style.removeProperty('display'); }}
                />
              ) : null}
              <Gem className={`w-5 h-5 text-gold-400 ${logoSrc ? 'hidden' : ''}`} />
            </div>
          </div>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-gold-gradient">
              {settings?.shop_name || 'Amrut Imitation'}
            </h1>
            <p className="text-[10px] text-amber-200/60 uppercase tracking-widest font-medium flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-gold-400" /> We sell Guranteed Imitation Jewellery            </p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* WhatsApp Seller Quick Button */}
          <a
            href={`https://wa.me/${(settings?.whatsapp_number || '919909282244').replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-600/30 transition"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp Seller</span>
          </a>

          {/* Wishlist Button — only if logged in */}
          {user && user.role === 'customer' && (
            <button
              onClick={onWishlistClick}
              className="relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-900/30 border border-rose-500/30 text-rose-300 text-xs font-medium hover:bg-rose-900/50 transition"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
              <span className="hidden sm:inline">Wishlist</span>
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow">
                  {wishlistCount}
                </span>
              )}
            </button>
          )}

          {/* Auth — Login / User Profile / Logout */}
          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-velvet-800 border border-gold-500/20">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-gold-600 to-amber-400 flex items-center justify-center text-velvet-900 font-bold text-[9px]">
                  {user.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <span className="text-xs text-amber-200 font-medium max-w-[80px] truncate">{user.name?.split(' ')[0]}</span>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-velvet-800 border border-gold-500/20 text-amber-200/70 text-xs hover:text-white hover:border-gold-500/50 transition"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold text-xs shadow-lg hover:brightness-110 active:scale-[0.98] transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login / Register</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
