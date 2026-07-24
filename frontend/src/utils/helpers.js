export const formatPrice = (price) => {
  if (price === undefined || price === null) return "₹0";
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price);
};

export const createWhatsAppUrl = (phoneNumber, product) => {
  if (!product) return '#';
  const cleanPhone = (phoneNumber || '919876543210').replace(/\D/g, '');
  
  const text = `Hello! I am interested in buying/asking price for this item:

✨ *${product.title}*
💰 *Price:* ${formatPrice(product.price)}
📦 *Stock Status:* ${product.quantity > 0 ? 'In Stock (' + product.quantity + ' available)' : 'Out of Stock'}
📝 *Details:* ${product.description || 'N/A'}

🖼 *Photo:* ${product.image_url || ''}

Could you please confirm availability and courier details?`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
};
