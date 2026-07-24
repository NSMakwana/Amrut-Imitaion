import React, { useState } from 'react';
import { MessageCircle, Eye, CheckCircle2, XCircle, Heart } from 'lucide-react';
import { formatPrice, createWhatsAppUrl } from '../utils/helpers';

export default function ProductCard({ product, whatsappNumber, onSelectProduct, user, wishlistIds, onWishlistToggle }) {
  const isAvailable = product.quantity > 0 && product.is_active;
  const whatsappUrl = createWhatsAppUrl(whatsappNumber, product);
  const isWishlisted = wishlistIds?.includes(product.id);
  const [toggling, setToggling] = useState(false);

  const handleWishlistClick = async (e) => {
    e.stopPropagation();
    if (!user) {
      // Signal parent to open auth modal
      if (onWishlistToggle) onWishlistToggle(null);
      return;
    }
    if (toggling) return;
    setToggling(true);
    try {
      if (onWishlistToggle) await onWishlistToggle(product.id);
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="group relative rounded-2xl bg-velvet-800/60 border border-gold-500/20 overflow-hidden hover:border-gold-400/50 transition-all duration-300 shadow-xl flex flex-col justify-between">
      <div>
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden bg-velvet-900">
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600'}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600';
            }}
          />

          {/* Stock Badge */}
          <div className="absolute top-3 left-3">
            {isAvailable ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[10px] font-semibold backdrop-blur-md">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> In Stock ({product.quantity})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-[10px] font-semibold backdrop-blur-md">
                <XCircle className="w-3 h-3 text-rose-400" /> Sold Out
              </span>
            )}
          </div>

          {/* Action buttons — top right */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            {/* Wishlist Heart */}
            <button
              onClick={handleWishlistClick}
              disabled={toggling}
              className={`p-2 rounded-full backdrop-blur-md transition shadow border ${
                isWishlisted
                  ? 'bg-rose-500 border-rose-400 text-white'
                  : 'bg-velvet-900/80 border-gold-500/30 text-amber-200 hover:bg-rose-900/80 hover:text-rose-300'
              }`}
              title={user ? (isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist') : 'Login to use Wishlist'}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-white' : ''}`} />
            </button>

            {/* Quick View */}
            <button
              onClick={() => onSelectProduct(product)}
              className="p-2 rounded-full bg-velvet-900/80 text-amber-200 hover:text-white hover:bg-gold-600 transition shadow-lg border border-gold-500/30"
              title="View Details"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4 space-y-2">
          <h3 className="font-serif text-lg font-bold text-white group-hover:text-gold-300 transition line-clamp-1">
            {product.title}
          </h3>
          <p className="text-xs text-amber-100/60 line-clamp-2 leading-relaxed">
            {product.description || 'Premium handcrafted imitation jewelry piece with golden finish.'}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 pt-0 space-y-3">
        <div className="flex items-baseline justify-between pt-2 border-t border-gold-500/10">
          <div>
            <span className="text-[10px] uppercase text-amber-200/50 block font-medium">Price</span>
            <span className="font-serif text-xl font-bold text-gold-gradient">
              {formatPrice(product.price)}
            </span>
          </div>
          <span className="text-[11px] text-amber-200/60 italic font-light">Ask for courier</span>
        </div>

        {/* WhatsApp Buy Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`w-full py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition shadow-lg ${
            isAvailable
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/20 active:scale-[0.98]'
              : 'bg-velvet-700/50 text-amber-200/40 cursor-not-allowed border border-gold-500/10'
          }`}
        >
          <MessageCircle className="w-4 h-4 text-emerald-200" />
          <span>{isAvailable ? 'Buy / Inquire on WhatsApp' : 'Inquire Stock Availability'}</span>
        </a>
      </div>
    </div>
  );
}
