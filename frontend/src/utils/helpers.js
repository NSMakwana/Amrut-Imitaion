export const formatPrice = (price) => {
  if (price === undefined || price === null) return "₹0";
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price);
};

export const getImageUrl = (url) => {
  if (!url) return "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600";
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const backendBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
  return `${backendBase}${url}`;
};

export const createWhatsAppUrl = (phoneNumber, product) => {
  if (!product) return '#';
  const cleanPhone = (phoneNumber || '919876543210').replace(/\D/g, '');
  const photoUrl = getImageUrl(product.image_url);
  
  const text = `Hello! I am interested in buying/asking price for this item:

✨ *${product.title}*
💰 *Price:* ${formatPrice(product.price)}
📦 *Stock Status:* ${product.quantity > 0 ? 'In Stock (' + product.quantity + ' available)' : 'Out of Stock'}
📝 *Details:* ${product.description || 'N/A'}

🖼 *Photo:* ${photoUrl}

Could you please confirm availability and courier details?`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
};
