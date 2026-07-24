import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import CategoryBar from './components/CategoryBar';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import FeedbackSection from './components/FeedbackSection';
import AdminDashboard from './components/AdminDashboard';
import AuthModal from './components/AuthModal';
import AdminLoginModal from './components/AdminLoginModal';
import WishlistDrawer from './components/WishlistDrawer';
import { api } from './services/api';
import { ShoppingBag, Sparkles, Shield } from 'lucide-react';

export default function App() {
  // Auth state
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('amrut_user')) || null; } catch { return null; }
  });

  // Admin state — completely separate from customer
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  // UI modals
  const [showAuth, setShowAuth] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);

  // Data state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [settings, setSettings] = useState({ whatsapp_number: '919876543210', shop_name: 'Amrut Imitation Jewelry' });
  const [wishlistIds, setWishlistIds] = useState([]);

  // Filter state
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // Persist user to localStorage
  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    localStorage.setItem('amrut_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    setWishlistIds([]);
    localStorage.removeItem('amrut_user');
  };

  const handleAdminAuth = (adminUser) => {
    setIsAdmin(true);
    setUser(adminUser);
    localStorage.setItem('amrut_user', JSON.stringify(adminUser));
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setUser(null);
    localStorage.removeItem('amrut_user');
  };

  // Fetch main data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory) params.category_id = selectedCategory;
      if (search) params.search = search;

      const [prodRes, catRes, fbRes, setRes] = await Promise.all([
        api.getProducts(params),
        api.getCategories(),
        api.getFeedbacks(),
        api.getSettings()
      ]);

      setProducts(prodRes.data);
      setCategories(catRes.data);
      setFeedbacks(fbRes.data);
      setSettings(setRes.data);
    } catch (err) {
      console.error('API error:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Fetch wishlist IDs for logged-in customer
  useEffect(() => {
    if (user && user.role === 'customer') {
      api.getWishlist(user.id)
        .then(res => setWishlistIds(res.data.map(item => item.product_id)))
        .catch(console.error);
    }
  }, [user]);

  // Wishlist toggle handler
  const handleWishlistToggle = async (productId) => {
    // If null passed, user is not logged in — show auth modal
    if (productId === null) {
      setShowAuth(true);
      return;
    }
    if (!user) {
      setShowAuth(true);
      return;
    }

    if (wishlistIds.includes(productId)) {
      await api.removeFromWishlist(user.id, productId);
      setWishlistIds(prev => prev.filter(id => id !== productId));
    } else {
      await api.addToWishlist(user.id, productId);
      setWishlistIds(prev => [...prev, productId]);
    }
  };

  // ─── ADMIN VIEW ──────────────────────────────────────────────
  if (isAdmin && user?.role === 'admin') {
    return (
      <div className="min-h-screen bg-velvet-900 text-amber-100 font-sans">
        {/* Admin Header Bar */}
        <header className="sticky top-0 z-40 bg-velvet-900/90 backdrop-blur-md border-b border-gold-500/20 px-4 lg:px-8 py-3.5 shadow-xl">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gold-700 to-gold-400 flex items-center justify-center">
                <Shield className="w-4 h-4 text-velvet-900" />
              </div>
              <div>
                <span className="font-serif text-lg font-bold text-gold-gradient">Amrut Imitation — Seller Panel</span>
                <span className="block text-[10px] text-gold-400/70 uppercase tracking-widest">Admin Dashboard</span>
              </div>
            </div>
            <button
              onClick={handleAdminLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-velvet-800 border border-gold-500/20 text-amber-200/70 text-xs hover:text-white hover:border-gold-500/50 transition"
            >
              Exit Admin
            </button>
          </div>
        </header>

        <AdminDashboard
          products={products}
          categories={categories}
          feedbacks={feedbacks}
          settings={settings}
          onRefresh={fetchData}
        />
      </div>
    );
  }

  // ─── CUSTOMER / PUBLIC VIEW ───────────────────────────────────
  return (
    <div className="min-h-screen bg-velvet-900 text-amber-100 font-sans selection:bg-gold-500 selection:text-velvet-900">

      {/* Customer Navbar — no admin toggle visible */}
      <Navbar
        user={user?.role === 'customer' ? user : null}
        wishlistCount={wishlistIds.length}
        onLoginClick={() => setShowAuth(true)}
        onLogout={handleLogout}
        onWishlistClick={() => setShowWishlist(true)}
        settings={settings}
      />

      <main className="space-y-6 pb-16">
        {/* Hero Banner */}
        <HeroBanner search={search} setSearch={setSearch} />

        {/* Category Pills */}
        <CategoryBar
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />

        {/* Products Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-gold-400" />
              Featured Showcase Catalog
            </h2>
            <span className="text-xs text-amber-200/60">
              {products.length} design items
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-velvet-800/50 animate-pulse border border-gold-500/10" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center rounded-3xl bg-velvet-800/30 border border-gold-500/10 space-y-3">
              <Sparkles className="w-8 h-8 text-gold-400 mx-auto" />
              <h3 className="font-serif text-lg text-gold-300 font-bold">No designs found</h3>
              <p className="text-xs text-amber-200/60 max-w-sm mx-auto">
                No products matched your filter. Try clearing the search or selecting a different category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  whatsappNumber={settings?.whatsapp_number}
                  onSelectProduct={setSelectedProduct}
                  user={user?.role === 'customer' ? user : null}
                  wishlistIds={wishlistIds}
                  onWishlistToggle={handleWishlistToggle}
                />
              ))}
            </div>
          )}
        </section>

        {/* Customer Feedback Section */}
        <FeedbackSection feedbacks={feedbacks} onFeedbackAdded={fetchData} />

        {/* Product Detail Modal */}
        {selectedProduct && (
          <ProductDetailModal
            product={selectedProduct}
            whatsappNumber={settings?.whatsapp_number}
            feedbacks={feedbacks}
            onClose={() => setSelectedProduct(null)}
          />
        )}
      </main>

      {/* Footer — discreet seller admin link */}
      <footer className="border-t border-gold-500/10 py-6 px-4 text-center text-xs text-amber-200/40">
        <p>© {new Date().getFullYear()} {settings?.shop_name || 'Amrut Imitation Jewelry'}. All rights reserved.</p>
        <p className="text-[10px] mt-1 text-amber-200/30">Direct WhatsApp Inquiry & Order Management System</p>
        <button
          onClick={() => setShowAdminLogin(true)}
          className="mt-3 text-[10px] text-amber-200/20 hover:text-amber-200/50 transition underline underline-offset-2"
        >
          Seller Login
        </button>
      </footer>

      {/* ─── Modals ───────────────────────────── */}

      {/* Customer Auth Modal */}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {/* Admin / Seller Login Modal */}
      {showAdminLogin && (
        <AdminLoginModal
          onClose={() => setShowAdminLogin(false)}
          onAdminAuth={handleAdminAuth}
        />
      )}

      {/* Wishlist Drawer */}
      {showWishlist && user?.role === 'customer' && (
        <WishlistDrawer
          user={user}
          whatsappNumber={settings?.whatsapp_number}
          onClose={() => setShowWishlist(false)}
        />
      )}
    </div>
  );
}
