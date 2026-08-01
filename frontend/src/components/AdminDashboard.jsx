import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Settings, Layers, ShoppingBag, MessageSquare, Save, Phone, Sparkles, Users } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' | 'categories' | 'settings' | 'feedbacks' | 'users'
  const [registeredUsers, setRegisteredUsers] = useState([]);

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
  const [savedSettingsMsg, setSavedSettingsMsg] = useState(false);

  // Delete product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.deleteProduct(id);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert("Error deleting product: " + err.message);
    }
  };

  // Toggle active stock status
  const handleToggleStock = async (product) => {
    try {
      await api.updateProduct(product.id, {
        is_active: !product.is_active
      });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert("Error updating stock status: " + err.message);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings({
        whatsapp_number: phone,
        shop_name: shopName
      });
      setSavedSettingsMsg(true);
      setTimeout(() => setSavedSettingsMsg(false), 3000);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert("Error saving settings: " + err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-8 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-velvet-800 to-velvet-900 border border-gold-500/30 shadow-xl">
        <div>
          <span className="text-xs text-gold-400 font-semibold uppercase tracking-widest block mb-1">Seller Control Panel</span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
            Admin Inventory & WhatsApp Catalog
          </h2>
        </div>

        <button
          onClick={() => { setEditingProduct(null); setShowProductForm(true); }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold text-xs shadow-lg hover:brightness-110 active:scale-95 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Stock Photo & Details</span>
        </button>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-gold-500/20 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'inventory' ? 'bg-gold-600/20 text-gold-300 border border-gold-500/30' : 'text-amber-200/60 hover:text-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Stock Inventory ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'categories' ? 'bg-gold-600/20 text-gold-300 border border-gold-500/30' : 'text-amber-200/60 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Categories ({categories.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('feedbacks')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'feedbacks' ? 'bg-gold-600/20 text-gold-300 border border-gold-500/30' : 'text-amber-200/60 hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Feedbacks ({feedbacks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'settings' ? 'bg-gold-600/20 text-gold-300 border border-gold-500/30' : 'text-amber-200/60 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>WhatsApp & Store Settings</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'users' ? 'bg-gold-600/20 text-gold-300 border border-gold-500/30' : 'text-amber-200/60 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Registered Customers</span>
        </button>
      </div>

      {/* Tab 1: Inventory Table */}
      {activeTab === 'inventory' && (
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
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold-500/10 text-white">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-amber-200/50 italic">
                      No stock added yet. Click "+ Add New Stock Photo & Details" to get started!
                    </td>
                  </tr>
                ) : (
                  products.map((prod) => {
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
                        <td className="p-4 font-semibold text-gold-300">{prod.title}</td>
                        <td className="p-4 text-amber-200/70">{cat?.name || "General"}</td>
                        <td className="p-4 font-serif font-bold text-gold-400">{formatPrice(prod.price)}</td>
                        <td className="p-4 font-semibold">{prod.quantity} pcs</td>
                        <td className="p-4">
                          <button
                            onClick={() => handleToggleStock(prod)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${
                              prod.is_active && prod.quantity > 0
                                ? "bg-emerald-950 text-emerald-300 border-emerald-500/30"
                                : "bg-rose-950 text-rose-300 border-rose-500/30"
                            }`}
                          >
                            {prod.is_active && prod.quantity > 0 ? "Active / In Stock" : "Inactive / Sold Out"}
                          </button>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => { setEditingProduct(prod); setShowProductForm(true); }}
                            className="p-2 rounded-lg bg-velvet-700 text-amber-200 hover:text-white hover:bg-gold-600 transition"
                            title="Edit Product"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-2 rounded-lg bg-rose-950/60 text-rose-300 hover:bg-rose-600 hover:text-white transition"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Categories */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="p-4 rounded-2xl bg-velvet-800/40 border border-gold-500/15 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-gold-300 text-sm">{cat.name}</h4>
                <p className="text-xs text-amber-100/60">{cat.description || "Jewelry category"}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Feedbacks */}
      {activeTab === 'feedbacks' && (
        <div className="space-y-3">
          {feedbacks.map((fb) => (
            <div key={fb.id} className="p-4 rounded-2xl bg-velvet-800/40 border border-gold-500/15 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-white">{fb.customer_name}</span>
                <span className="ml-2 text-gold-400">{'★'.repeat(fb.rating)}</span>
                <p className="text-amber-100/70 mt-1">"{fb.comment}"</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: WhatsApp Settings */}
      {activeTab === 'settings' && (
        <div className="max-w-md rounded-2xl bg-velvet-800/40 border border-gold-500/20 p-6 space-y-4 text-xs">
          <h3 className="font-serif text-lg font-bold text-gold-gradient flex items-center gap-2">
            <Phone className="w-4 h-4 text-gold-400" /> WhatsApp Seller Phone Setup
          </h3>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-amber-200 font-medium mb-1">
                Seller WhatsApp Mobile Number (with country code)
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 919876543210"
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-900 border border-gold-500/20 text-white font-mono text-sm focus:border-gold-400"
              />
              <p className="text-[11px] text-amber-200/50 mt-1">
                Customers clicking "Buy on WhatsApp" will automatically send screenshots & orders to this mobile number.
              </p>
            </div>

            <div>
              <label className="block text-amber-200 font-medium mb-1">Shop / Brand Name</label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-900 border border-gold-500/20 text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold flex items-center justify-center gap-2 shadow-lg hover:brightness-110"
            >
              <Save className="w-4 h-4" /> Save WhatsApp Settings
            </button>

            {savedSettingsMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-500/30 text-emerald-300 text-center font-semibold animate-fadeIn">
                ✓ WhatsApp Seller settings saved successfully!
              </div>
            )}
          </form>
        </div>
      )}

      {/* Tab 5: Registered Customers */}
      {activeTab === 'users' && (
        <AdminUserList users={registeredUsers} />
      )}

      {/* Admin Product Form Modal */}
      {showProductForm && (
        <AdminProductForm
          categories={categories}
          initialData={editingProduct}
          onClose={() => setShowProductForm(false)}
          onProductSaved={() => {
            if (onRefresh) onRefresh();
          }}
        />
      )}

    </div>
  );
}
