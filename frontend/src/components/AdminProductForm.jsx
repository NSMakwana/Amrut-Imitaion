import React, { useState, useRef } from 'react';
import { Camera, Upload, Plus, X, Check, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

export default function AdminProductForm({ categories, onProductSaved, onClose, initialData = null }) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [price, setPrice] = useState(initialData?.price || '');
  const [quantity, setQuantity] = useState(initialData?.quantity || 1);
  const [categoryId, setCategoryId] = useState(initialData?.category_id || (categories[0]?.id || ''));
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || '');
  const [isNewArrival, setIsNewArrival] = useState(initialData?.is_new_arrival || false);
  
  // Camera & Upload state
  const [photoMode, setPhotoMode] = useState('upload'); // 'upload' | 'camera'
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Handle File Upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadFile(file);
      setImageUrl(res.data.url);
    } catch (err) {
      alert("Error uploading file: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  // Start Camera
  const startCamera = async () => {
    setIsCameraActive(true);
    setPhotoMode('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert("Camera access error: " + err.message + ". Please ensure camera permissions are allowed.");
      setIsCameraActive(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Snap Photo
  const snapPhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const base64Data = canvas.toDataURL('image/png');
    stopCamera();
    
    setUploading(true);
    try {
      const res = await api.uploadCameraPhoto(base64Data);
      setImageUrl(res.data.url);
    } catch (err) {
      alert("Error uploading camera snapshot: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  // Quick Add Category
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName) return;
    try {
      const res = await api.createCategory({ name: newCatName, description: "Custom category" });
      setCategoryId(res.data.id);
      setNewCatName('');
      setShowCategoryModal(false);
      if (onProductSaved) onProductSaved(); // Refresh categories
    } catch (err) {
      alert("Error adding category: " + err.message);
    }
  };

  // Submit Product Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !price || !categoryId) {
      alert("Please fill in Title, Price, and Category.");
      return;
    }

    const payload = {
      title,
      description,
      price: parseFloat(price),
      quantity: parseInt(quantity, 10),
      category_id: categoryId,
      image_url: imageUrl || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
      is_active: parseInt(quantity, 10) > 0,
      is_new_arrival: isNewArrival
    };

    try {
      if (initialData?.id) {
        await api.updateProduct(initialData.id, payload);
      } else {
        await api.createProduct(payload);
      }
      stopCamera();
      if (onProductSaved) onProductSaved();
      onClose();
    } catch (err) {
      alert("Failed to save product: " + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl bg-velvet-900 border border-gold-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gold-500/20 pb-4">
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-gold-gradient">
            {initialData ? "Edit Jewelry Stock" : "Add New Stock Photo & Details"}
          </h3>
          <button onClick={() => { stopCamera(); onClose(); }} className="p-2 text-amber-200 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Photo Capture / Upload Section */}
          <div className="space-y-2">
            <label className="block text-amber-200 font-semibold uppercase tracking-wider">
              Product Photo
            </label>

            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => { stopCamera(); setPhotoMode('upload'); }}
                className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 border font-medium ${
                  photoMode === 'upload' ? 'bg-gold-600/20 border-gold-400 text-gold-300' : 'bg-velvet-800 border-gold-500/10 text-amber-200/60'
                }`}
              >
                <Upload className="w-4 h-4" /> Upload File
              </button>

              <button
                type="button"
                onClick={startCamera}
                className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 border font-medium ${
                  photoMode === 'camera' ? 'bg-gold-600/20 border-gold-400 text-gold-300' : 'bg-velvet-800 border-gold-500/10 text-amber-200/60'
                }`}
              >
                <Camera className="w-4 h-4" /> Take Camera Photo
              </button>
            </div>

            {/* Upload File Input */}
            {photoMode === 'upload' && (
              <div>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 border-2 border-dashed border-gold-500/30 rounded-2xl bg-velvet-800/50 text-amber-200/70 hover:border-gold-400 flex flex-col items-center justify-center gap-1 transition"
                >
                  <Upload className="w-6 h-6 text-gold-400" />
                  <span>Click to select product image from phone / computer</span>
                </button>
              </div>
            )}

            {/* Live Camera View */}
            {photoMode === 'camera' && (
              <div className="relative rounded-2xl overflow-hidden bg-black border border-gold-500/30 aspect-video flex items-center justify-center">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <canvas ref={canvasRef} className="hidden" />

                {isCameraActive && (
                  <button
                    type="button"
                    onClick={snapPhoto}
                    className="absolute bottom-3 px-6 py-2.5 rounded-full bg-gold-500 text-velvet-900 font-bold shadow-lg flex items-center gap-2 hover:brightness-110 active:scale-95"
                  >
                    <Camera className="w-4 h-4" /> Snap Photo
                  </button>
                )}
              </div>
            )}

            {/* Image Preview */}
            {imageUrl && (
              <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-gold-400 mt-2">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] text-center text-emerald-400 font-bold py-0.5">
                  Uploaded ✓
                </span>
              </div>
            )}
          </div>

          {/* Title & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-amber-200 font-medium mb-1">Title / Name *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Royal Kundan Set"
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:border-gold-400"
              />
            </div>

            <div>
              <label className="block text-amber-200 font-medium mb-1">Price (₹) *</label>
              <input
                type="number"
                required
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 1499"
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:border-gold-400"
              />
            </div>
          </div>

          {/* Category & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-amber-200 font-medium">Category *</label>
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(true)}
                  className="text-gold-400 text-[11px] hover:underline flex items-center gap-1 font-semibold"
                >
                  <Plus className="w-3 h-3" /> New Category
                </button>
              </div>

              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:border-gold-400"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-amber-200 font-medium mb-1">Stock Quantity</label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:border-gold-400"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-amber-200 font-medium mb-1">Description</label>
            <textarea
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details about craftsmanship, finish, stone type..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:border-gold-400"
            />
          </div>

          {/* New Arrival Toggle */}
          <label className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
            isNewArrival ? 'bg-gold-500/10 border-gold-500/40' : 'bg-velvet-800/40 border-gold-500/15 hover:border-gold-500/30'
          }`}>
            <input
              type="checkbox"
              checked={isNewArrival}
              onChange={(e) => setIsNewArrival(e.target.checked)}
              className="w-4 h-4 accent-amber-400 shrink-0"
            />
            <div>
              <span className="text-xs font-bold text-amber-200">✨ Mark as New Arrival</span>
              <p className="text-[11px] text-amber-200/50 mt-0.5">Displays a glowing gold "NEW ARRIVAL" badge on the storefront product card.</p>
            </div>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => { stopCamera(); onClose(); }}
              className="w-1/2 py-3 rounded-xl bg-velvet-800 text-amber-200 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="w-1/2 py-3 rounded-xl bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold hover:brightness-110 shadow-lg"
            >
              {uploading ? "Uploading..." : (initialData ? "Update Stock" : "Save & Add Stock")}
            </button>
          </div>
        </form>

        {/* Modal for adding New Category inline */}
        {showCategoryModal && (
          <div className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4">
            <div className="w-full max-w-xs bg-velvet-900 border border-gold-500/40 rounded-2xl p-4 space-y-3">
              <h4 className="text-sm font-bold text-gold-400">Add New Category</h4>
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Mangalsutra, Finger Rings"
                className="w-full px-3 py-2 rounded-lg bg-velvet-800 border border-gold-500/20 text-white text-xs"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="w-1/2 py-2 rounded-lg bg-velvet-800 text-amber-200 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="w-1/2 py-2 rounded-lg bg-gold-500 text-velvet-900 font-bold text-xs"
                >
                  Save Category
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
