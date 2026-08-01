import React, { useState, useEffect } from 'react';
import { X, Heart, MessageCircle, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { formatPrice, createWhatsAppUrl, getImageUrl } from '../utils/helpers';
import { api } from '../services/api';

export default function WishlistDrawer({ user, whatsappNumber, onClose }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const res = await api.getWishlist(user.id);
      setWishlistItems(res.data);
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [user?.id]);

  const handleRemove = async (productId) => {
    try {
      await api.removeFromWishlist(user.id, productId);
      setWishlistItems((prev) => prev.filter((item) => item.product_id !== productId));
    } catch (err) {
      console.error('Error removing from wishlist:', err);
    }
  };

  // Build a combined WhatsApp message for entire wishlist
  const buildWishlistWhatsAppUrl = () => {
    if (wishlistItems.length === 0) return '#';
    const phone = (whatsappNumber || '919876543210').replace(/\D/g, '');
    const itemLines = wishlistItems
      .filter((item) => item.product)
      .map((item, idx) =>
        `${idx + 1}. *${item.product.title}* — ${formatPrice(item.product.price)}`
      )
      .join('\n');

    const text = `Hello! I'm interested in ordering these items from my wishlist:\n\n${itemLines}\n\nCould you please confirm availability and shipping cost?`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer panel */}
      <div className="relative w-full max-w-sm bg-velvet-900 border-l border-gold-500/20 h-full flex flex-col shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gold-500/20">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-rose-400 fill-rose-400" />
            <h2 className="font-serif text-lg font-bold text-gold-gradient">My Wishlist</h2>
            {wishlistItems.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-gold-500/20 text-gold-300 text-[10px] font-bold border border-gold-500/30">
                {wishlistItems.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-velvet-800 text-amber-200 hover:text-white hover:bg-gold-600 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wishlist Items */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-20 rounded-2xl bg-velvet-800/50 animate-pulse" />
              ))}
            </div>
          ) : wishlistItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4 pb-10">
              <div className="w-16 h-16 rounded-full bg-velvet-800 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-gold-400/40" />
              </div>
              <div>
                <p className="font-serif text-base font-bold text-amber-200">Your wishlist is empty</p>
                <p className="text-xs text-amber-200/50 mt-1">
                  Tap the ❤️ heart icon on any jewelry item to save it here!
                </p>
              </div>
            </div>
          ) : (
            wishlistItems.map((item) => {
              const prod = item.product;
              if (!prod) return null;
              const waUrl = createWhatsAppUrl(whatsappNumber, prod);

              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-velvet-800/50 border border-gold-500/10 hover:border-gold-500/30 transition"
                >
                  {/* Product Image */}
                  <img
                    src={getImageUrl(prod.image_url)}
                    alt={prod.title}
                    className="w-16 h-16 rounded-xl object-cover border border-gold-500/20 shrink-0"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=200';
                    }}
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white line-clamp-1">{prod.title}</h4>
                    <p className="font-serif text-sm font-bold text-gold-400 mt-0.5">{formatPrice(prod.price)}</p>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-emerald-400 hover:text-emerald-300 transition"
                    >
                      <MessageCircle className="w-3 h-3" />
                      Inquire on WhatsApp
                    </a>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => handleRemove(prod.id)}
                    className="p-2 rounded-lg bg-rose-950/60 text-rose-400 hover:bg-rose-600 hover:text-white transition shrink-0"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer — Inquire All on WhatsApp */}
        {wishlistItems.length > 0 && (
          <div className="px-4 py-4 border-t border-gold-500/20 space-y-2">
            <a
              href={buildWishlistWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl hover:brightness-110 active:scale-[0.98] transition"
            >
              <MessageCircle className="w-4 h-4 text-emerald-100" />
              Inquire All {wishlistItems.length} Items on WhatsApp
            </a>
            <p className="text-[10px] text-amber-200/40 text-center">
              Sends a combined message with all your saved items to the seller.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
