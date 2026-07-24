import React from 'react';
import { X, MessageCircle, CheckCircle2, XCircle, Share2, Sparkles, Star } from 'lucide-react';
import { formatPrice, createWhatsAppUrl } from '../utils/helpers';

export default function ProductDetailModal({ product, whatsappNumber, onClose, feedbacks = [] }) {
  if (!product) return null;

  const isAvailable = product.quantity > 0 && product.is_active;
  const whatsappUrl = createWhatsAppUrl(whatsappNumber, product);
  const productFeedbacks = feedbacks.filter(f => f.product_id === product.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-velvet-900 border border-gold-500/30 p-6 sm:p-8 shadow-2xl space-y-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-velvet-800 text-amber-200 hover:text-white hover:bg-gold-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Image View */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-velvet-800 border border-gold-500/20">
            <img
              src={product.image_url || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600"}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {isAvailable ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 text-xs font-semibold border border-emerald-500/30">
                    In Stock ({product.quantity} items)
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-400 text-xs font-semibold border border-rose-500/30">
                    Out of Stock
                  </span>
                )}
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gold-gradient">
                {product.title}
              </h2>
            </div>

            <div className="p-3.5 rounded-xl bg-velvet-800/80 border border-gold-500/10 space-y-1">
              <span className="text-xs text-amber-200/50 uppercase font-medium">Price</span>
              <div className="font-serif text-3xl font-bold text-gold-400">
                {formatPrice(product.price)}
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-amber-200 uppercase tracking-wider">Description</h4>
              <p className="text-xs sm:text-sm text-amber-100/70 leading-relaxed font-light">
                {product.description || "Beautiful imitation jewelry set crafted with premium gold polish and finest synthetic stones."}
              </p>
            </div>

            {/* WhatsApp Purchase Call-to-action */}
            <div className="pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/20 hover:brightness-110 active:scale-[0.98] transition"
              >
                <MessageCircle className="w-5 h-5 text-emerald-100" />
                <span>Send WhatsApp Screenshot & Buy</span>
              </a>
              <p className="text-[11px] text-amber-200/50 text-center mt-2">
                Clicking opens WhatsApp prefilled with product title & details for seller!
              </p>
            </div>
          </div>
        </div>

        {/* Customer Reviews for this product */}
        {productFeedbacks.length > 0 && (
          <div className="pt-4 border-t border-gold-500/20 space-y-3">
            <h4 className="font-serif text-lg font-bold text-amber-200 flex items-center gap-2">
              <Star className="w-4 h-4 text-gold-400 fill-gold-400" /> Customer Feedbacks ({productFeedbacks.length})
            </h4>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
              {productFeedbacks.map((fb) => (
                <div key={fb.id} className="p-3 rounded-xl bg-velvet-800/50 border border-gold-500/10 text-xs">
                  <div className="flex items-center justify-between text-amber-200 font-semibold mb-1">
                    <span>{fb.customer_name}</span>
                    <div className="flex text-gold-400">
                      {'★'.repeat(fb.rating)}
                    </div>
                  </div>
                  <p className="text-amber-100/70 italic">"{fb.comment}"</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
