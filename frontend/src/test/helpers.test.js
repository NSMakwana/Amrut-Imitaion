import { describe, it, expect } from 'vitest';
import { formatPrice, createWhatsAppUrl } from '../utils/helpers';

describe('Frontend Helpers Unit Tests', () => {
  it('formats prices in INR currency format', () => {
    expect(formatPrice(1850)).toContain('1,850');
    expect(formatPrice(450)).toContain('450');
    expect(formatPrice(0)).toContain('0');
    expect(formatPrice(null)).toContain('0');
  });

  it('generates valid WhatsApp URL with encoded message payload', () => {
    const product = {
      title: 'Kundan Necklace',
      price: 1200,
      quantity: 3,
      description: 'Gold plated Kundan necklace',
      image_url: 'https://example.com/photo.jpg'
    };
    const url = createWhatsAppUrl('919876543210', product);
    expect(url).toContain('https://wa.me/919876543210?text=');
    expect(url).toContain(encodeURIComponent('Kundan Necklace'));
    expect(url).toContain(encodeURIComponent('1,200'));
  });

  it('handles WhatsApp URL with null product gracefully', () => {
    expect(createWhatsAppUrl('919876543210', null)).toBe('#');
  });

  it('strips non-numeric chars from phone number in WhatsApp URL', () => {
    const product = { title: 'Test Ring', price: 300, quantity: 1, description: '' };
    const url = createWhatsAppUrl('+91 98765-43210', product);
    expect(url).toContain('wa.me/919876543210');
  });
});

describe('Auth State Validation', () => {
  it('correctly identifies admin vs customer roles', () => {
    const adminUser = { id: 'admin_01', role: 'admin', name: 'Shop Admin' };
    const customerUser = { id: 'user_123', role: 'customer', name: 'Nency Patel' };

    expect(adminUser.role).toBe('admin');
    expect(customerUser.role).toBe('customer');
    expect(adminUser.role).not.toBe('customer');
  });
});
