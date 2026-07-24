import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import CategoryBar from './components/CategoryBar';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import FeedbackSection from './components/FeedbackSection';
import AdminDashboard from './components/AdminDashboard';
import { api } from './services/api';
import { Sparkles, ShoppingBag } from 'lucide-react';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [settings, setSettings] = useState({ whatsapp_number: "919876543210", shop_name: "Amrut Imitation Jewelry" });

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes, fbRes, setRes] = await Promise.all([
        api.getProducts({ category_id: selectedCategory, search }),
        api.getCategories(),
        api.getFeedbacks(),
        api.getSettings()
      ]);

      setProducts(prodRes.data);
      setCategories(catRes.data);
      setFeedbacks(fbRes.data);
      setSettings(setRes.data);
    } catch (err) {
      console.error("API error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCategory, search]);

  return (
    <div className="min-h-screen bg-velvet-900 text-amber-100 font-sans selection:bg-gold-500 selection:text-velvet-900">
      
      {/* Navigation Header */}
      <Navbar
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
        whatsappNumber={settings?.whatsapp_number}
        shopName={settings?.shop_name}
      />

      {/* Main Content Area */}
      {isAdmin ? (
        <AdminDashboard
          products={products}
          categories={categories}
          feedbacks={feedbacks}
          settings={settings}
          onRefresh={fetchData}
        />
      ) : (
        <main className="space-y-6 pb-16">
          {/* Hero Showcase Banner & Search */}
          <HeroBanner search={search} setSearch={setSearch} />

          {/* Category Filter Pills */}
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
                <span>Featured Showcase Catalog</span>
              </h2>

              <span className="text-xs text-amber-200/60">
                Showing {products.length} design items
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
                  No products matched your search or category filter. Try clearing filters or view all designs.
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
                  />
                ))}
              </div>
            )}
          </section>

          {/* Customer Reviews & Feedback Section */}
          <FeedbackSection
            feedbacks={feedbacks}
            onFeedbackAdded={fetchData}
          />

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
      )}

      {/* Footer */}
      <footer className="border-t border-gold-500/10 py-6 px-4 text-center text-xs text-amber-200/40">
        <p>© {new Date().getFullYear()} {settings?.shop_name || "Amrut Imitation Jewelry"}. All rights reserved.</p>
        <p className="text-[10px] mt-1 text-amber-200/30">Direct WhatsApp Inquiry & Order Management System</p>
      </footer>
    </div>
  );
}
