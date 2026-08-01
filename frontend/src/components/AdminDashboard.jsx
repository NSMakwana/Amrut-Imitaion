import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Settings, Layers, ShoppingBag, MessageSquare, Save, Phone, Sparkles, Users, Star, Filter } from 'lucide-react';
import AdminUserList from './AdminUserList';
import { api } from '../services/api';
import { formatPrice, getImageUrl } from '../utils/helpers';
import AdminProductForm from './AdminProductForm';

export default function AdminDashboard({
  products,
  categories,
  feedbacks,
  settings,
  onRefresh
}) {
  const [activeTab, setActiveTab] = useState('inventory');
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('all');

  useEffect(() => {
    if (activeTab === 'users') {
      api.getAdminUsers().then(res => setRegisteredUsers(res.data)).catch(console.error);
    }
  }, [activeTab]);

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Settings Form State
  const [phone, setPhone] = useState(settings?.whatsapp_number || '919876543210');
  const [shopName, setShopName] = useState(settings?.shop_name || 'Amrut Imitation Jewelry');
  const [logoUrl, setLogoUrl] = useState(settings?.logo_url || '');
  const [heroBannerText, setHeroBannerText] = useState(settings?.hero_banner_text || 'Explore Kundan, CZ & Temple Imitation Collections');
  const [logoUploading, setLogoUploading] = useState(false);
  const [savedSettingsMsg, setSavedSettingsMsg] = useState(false);

  // Delete product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this product?')) return;
    try {
      await api.deleteProduct(id);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Error deleting product: ' + err.message);
    }
  };

  // Delete feedback
  const handleDeleteFeedback = async (id) => {
    if (!window.confirm('Delete this customer review permanently?')) return;
    try {
      await api.deleteFeedback(id);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Error deleting feedback: ' + err.message);
    }
  };

  // Toggle active stock status
  const handleToggleStock = async (product) => {
    try {
      await api.updateProduct(product.id, { is_active: !product.is_active });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Error updating stock status: ' + err.message);
    }
  };

  // Toggle New Arrival flag
  const handleToggleNewArrival = async (product) => {
    try {
      await api.updateProduct(product.id, { is_new_arrival: !product.is_new_arrival });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Error updating new arrival flag: ' + err.message);
    }
  };

  // Upload Logo
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLogoUploading(true);
    try {
      const res = await api.uploadFile(file);
      setLogoUrl(res.data.url);
    } catch (err) {
      alert('Error uploading logo: ' + err.message);
    } finally {
      setLogoUploading(false);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings({
        whatsapp_number: phone,
        shop_name: shopName,
        logo_url: logoUrl || null,
        hero_banner_text: heroBannerText
      });
      setSavedSettingsMsg(true);
      setTimeout(() => setSavedSettingsMsg(false), 3000);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Error saving settings: ' + err.message);
    }
  };

  // Filtered products for Inventory tab
  const filteredProducts = inventoryCategoryFilter === 'all'
    ? products
    : products.filter(p => p.category_id === inventoryCategoryFilter);

  const tabs = [
    { id: 'inventory', label: 'Inventory', icon: ShoppingBag },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'feedbacks', label: 'Customer Reviews', icon: MessageSquare },
    { id: 'settings', label: 'Store Settings', icon: Settings },
    { id: 'users', label: 'Customers', icon: Users },
  ];

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-8 space-y-6">

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-velvet-800 to-velvet-900 border border-gold-500/30 shadow-xl">
        <div>
          <span className="text-xs text-gold-400 font-semibold uppercase tracking-widest block mb-1">Seller Control Panel</span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
            Admin Inventory & WhatsApp Catalog
          </h2>
          <p className="text-xs text-amber-200/50 mt-1">
            {products.length} products · {categories.length} categories · {feedbacks.length} reviews
          </p>
        </div>
        <button
          onClick={() => { setEditingProduct(null); setShowProductForm(true); }}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold text-sm shadow-lg hover:brightness-110 active:scale-[0.98] transition"
        >
          <Plus className="w-4 h-4" /> Add New Stock
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-gold-500/20 pb-3">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === id
                ? 'bg-gold-600/20 text-gold-300 border border-gold-500/30'
                : 'text-amber-200/60 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* ── Tab 1: Inventory ── */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-gold-400/60" />
            <span className="text-[11px] text-amber-200/60 font-medium">Filter by Category:</span>
            <button
              onClick={() => setInventoryCategoryFilter('all')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                inventoryCategoryFilter === 'all'
                  ? 'bg-gold-500/20 text-gold-300 border-gold-500/40'
                  : 'border-gold-500/10 text-amber-200/50 hover:border-gold-500/30 hover:text-white'
              }`}
            >
              All ({products.length})
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setInventoryCategoryFilter(cat.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                  inventoryCategoryFilter === cat.id
                    ? 'bg-gold-500/20 text-gold-300 border-gold-500/40'
                    : 'border-gold-500/10 text-amber-200/50 hover:border-gold-500/30 hover:text-white'
                }`}
              >
                {cat.name} ({products.filter(p => p.category_id === cat.id).length})
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-velvet-800/40 border border-gold-500/15 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-velvet-900/90 text-amber-200/70 border-b border-gold-500/20 uppercase tracking-wider text-[10px]">
                    <th className="p-4">Photo</th>
                    <th className="p-4">Title</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Badges</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold-500/10 text-white">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="p-8 text-center text-amber-200/50 italic">
                        {inventoryCategoryFilter === 'all'
                          ? 'No stock added yet. Click "+ Add New Stock" to get started!'
                          : 'No products in this category.'}
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((prod) => {
                      const cat = categories.find(c => c.id === prod.category_id);
                      return (
                        <tr key={prod.id} className="hover:bg-velvet-800/50 transition">
                          <td className="p-4">
                            <img
                              src={getImageUrl(prod.image_url)}
                              alt={prod.title}
                              className="w-12 h-12 rounded-xl object-cover border border-gold-500/20"
                            />
                          </td>
                          <td className="p-4">
                            <div>
                              <span className="font-semibold text-white">{prod.title}</span>
                              {prod.is_new_arrival && (
                                <span className="ml-2 px-1.5 py-0.5 rounded-full bg-gold-500/20 text-gold-300 text-[9px] font-bold border border-gold-500/30">✨ NEW</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-amber-200/70">{cat?.name || '—'}</td>
                          <td className="p-4 font-bold text-gold-400 font-serif">{formatPrice(prod.price)}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                              prod.is_active
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-950 text-rose-300 border-rose-500/30'
                            }`}>
                              {prod.is_active ? `✓ ${prod.quantity} left` : 'Sold Out'}
                            </span>
                          </td>
                          <td className="p-4">
                            {/* New Arrival toggle */}
                            <button
                              onClick={() => handleToggleNewArrival(prod)}
                              title={prod.is_new_arrival ? 'Remove New Arrival badge' : 'Mark as New Arrival'}
                              className={`text-[10px] px-2 py-1 rounded-full border transition font-semibold ${
                                prod.is_new_arrival
                                  ? 'bg-gold-500/20 text-gold-300 border-gold-500/30'
                                  : 'bg-velvet-900 text-amber-200/40 border-gold-500/10 hover:border-gold-500/30'
                              }`}
                            >
                              ✨ {prod.is_new_arrival ? 'New' : '+ New'}
                            </button>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                onClick={() => handleToggleStock(prod)}
                                className="text-[10px] px-2 py-1 rounded-lg border border-gold-500/20 text-amber-200/60 hover:text-white hover:border-gold-500/40 transition font-medium"
                              >
                                {prod.is_active ? 'Mark Sold Out' : 'Restock'}
                              </button>
                              <button
                                onClick={() => { setEditingProduct(prod); setShowProductForm(true); }}
                                className="p-1.5 rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20 transition"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="p-1.5 rounded-lg bg-rose-950/60 text-rose-400 hover:bg-rose-600/30 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 2: Categories ── */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categories.length === 0 ? (
            <p className="col-span-2 text-center text-amber-200/50 italic py-10">No categories yet.</p>
          ) : (
            categories.map((cat) => (
              <div key={cat.id} className="p-5 rounded-2xl bg-velvet-800/50 border border-gold-500/15 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gold-500/20 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-gold-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{cat.name}</h4>
                    <p className="text-[11px] text-amber-200/60">{cat.description}</p>
                    <p className="text-[10px] text-gold-400 mt-1">{products.filter(p => p.category_id === cat.id).length} products</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
                    try { await api.deleteCategory(cat.id); onRefresh(); } catch (err) { alert(err.message); }
                  }}
                  className="p-2 rounded-xl bg-rose-950/60 text-rose-400 hover:bg-rose-600/20 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── Tab 3: Customer Reviews ── */}
      {activeTab === 'feedbacks' && (
        <div className="space-y-3">
          {feedbacks.length === 0 ? (
            <p className="text-center text-amber-200/50 italic py-10">No customer reviews yet.</p>
          ) : (
            feedbacks.map((fb) => (
              <div key={fb.id} className="p-4 rounded-2xl bg-velvet-800/40 border border-gold-500/15 flex items-start justify-between gap-3 text-xs">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-white">{fb.customer_name}</span>
                    <span className="text-gold-400">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                    <span className="text-amber-200/40 text-[10px]">
                      {new Date(fb.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <p className="text-amber-100/70 mt-1 leading-relaxed">"{fb.comment}"</p>
                </div>
                <button
                  onClick={() => handleDeleteFeedback(fb.id)}
                  className="p-2 rounded-xl bg-rose-950/60 text-rose-400 hover:bg-rose-600/30 transition shrink-0"
                  title="Delete this review"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── Tab 4: Store Settings ── */}
      {activeTab === 'settings' && (
        <div className="max-w-lg rounded-2xl bg-velvet-800/40 border border-gold-500/20 p-6 space-y-5 text-xs">
          <h3 className="font-serif text-lg font-bold text-gold-gradient flex items-center gap-2">
            <Settings className="w-4 h-4 text-gold-400" /> Store & WhatsApp Settings
          </h3>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            {/* WhatsApp Number */}
            <div>
              <label className="block text-amber-200 font-medium mb-1">
                Seller WhatsApp Number (with country code)
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 919876543210"
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-900 border border-gold-500/20 text-white font-mono text-sm focus:border-gold-400 transition"
              />
              <p className="text-[11px] text-amber-200/50 mt-1">
                Customers clicking "Buy on WhatsApp" will send orders to this number.
              </p>
            </div>

            {/* Shop Name */}
            <div>
              <label className="block text-amber-200 font-medium mb-1">Shop / Brand Name</label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-900 border border-gold-500/20 text-white transition focus:border-gold-400"
              />
            </div>

            {/* Logo Upload */}
            <div>
              <label className="block text-amber-200 font-medium mb-1">Brand Logo Image</label>
              <div className="flex items-center gap-3">
                {logoUrl && (
                  <img
                    src={getImageUrl(logoUrl)}
                    alt="Logo preview"
                    className="w-12 h-12 rounded-xl object-contain border border-gold-500/30 bg-velvet-900 p-1"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                )}
                <div className="flex-1">
                  <label className="flex items-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-velvet-900 border border-gold-500/20 text-amber-200/70 cursor-pointer hover:border-gold-400 transition">
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    {logoUploading ? '⏳ Uploading...' : '📁 Upload Logo (PNG / JPG recommended)'}
                  </label>
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Or paste image URL directly..."
                    className="w-full mt-1.5 px-3.5 py-2 rounded-xl bg-velvet-900 border border-gold-500/10 text-white text-[11px] placeholder-amber-200/30 focus:border-gold-400 transition"
                  />
                </div>
              </div>
            </div>

            {/* Hero Banner Text */}
            <div>
              <label className="block text-amber-200 font-medium mb-1">
                ✨ Homepage Hero Announcement
              </label>
              <input
                type="text"
                value={heroBannerText}
                onChange={(e) => setHeroBannerText(e.target.value)}
                placeholder="e.g. New Bridal Arrivals Just In!"
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-900 border border-gold-500/20 text-white focus:border-gold-400 transition"
              />
              <p className="text-[11px] text-amber-200/50 mt-1">
                This appears as the main headline in the homepage banner. Use it to announce new stock!
              </p>
            </div>

            {/* New Arrival Tip */}
            <div className="p-3.5 rounded-xl bg-gold-500/5 border border-gold-500/20 text-amber-200/70 text-[11px] leading-relaxed">
              <p className="font-semibold text-gold-300 mb-1">💡 How to Highlight New Arrivals</p>
              <p>In the Inventory tab, click the <span className="text-gold-300 font-semibold">✨ + New</span> button on any product to mark it as a New Arrival — it will display a glowing gold badge on the storefront!</p>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition"
            >
              <Save className="w-4 h-4" /> Save All Store Settings
            </button>

            {savedSettingsMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-500/30 text-emerald-300 text-center font-semibold animate-fadeIn">
                ✓ Store settings saved successfully!
              </div>
            )}
          </form>
        </div>
      )}

      {/* ── Tab 5: Registered Customers ── */}
      {activeTab === 'users' && (
        <AdminUserList users={registeredUsers} />
      )}

      {/* Product Form Modal */}
      {showProductForm && (
        <AdminProductForm
          categories={categories}
          initialData={editingProduct}
          onClose={() => { setShowProductForm(false); setEditingProduct(null); }}
          onProductSaved={() => { if (onRefresh) onRefresh(); }}
        />
      )}
    </div>
  );
}
