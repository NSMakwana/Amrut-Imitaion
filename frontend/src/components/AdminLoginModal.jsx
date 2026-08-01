import React, { useState } from 'react';
import { X, Shield, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export default function AdminLoginModal({ onClose, onAdminAuth }) {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.login({ email_or_phone: emailOrPhone, password });

      if (res.data.user.role === 'admin') {
        onAdminAuth(res.data.user);
        onClose();
      } else {
        setError('Invalid admin credentials.');
      }
    } catch {
      setError('Incorrect admin email/phone or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-sm bg-velvet-900 border border-gold-500/30 rounded-3xl p-7 shadow-2xl space-y-6">

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-velvet-800 text-amber-200 hover:text-white hover:bg-gold-600 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon & Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-tr from-gold-700 via-gold-400 to-gold-200 p-0.5 shadow-lg shadow-gold-500/20">
            <div className="w-full h-full bg-velvet-900 rounded-full flex items-center justify-center">
              <Shield className="w-7 h-7 text-gold-400" />
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-gold-400 uppercase tracking-widest mb-1">
              <Sparkles className="w-3 h-3" /> Seller Access Only
            </div>
            <h3 className="font-serif text-xl font-bold text-gold-gradient">Admin / Seller Login</h3>
            <p className="text-xs text-amber-200/50 mt-1">Enter seller password to access inventory management.</p>
          </div>
        </div>

        {/* Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-center font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-amber-200 font-medium mb-1.5">Seller Email or Phone</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-gold-400/60 pointer-events-none" />
              <input
                type="text"
                required
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder="Enter seller email or phone"
                autoFocus
                className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-velvet-800 border border-gold-500/20 text-white placeholder-amber-200/30 focus:outline-none focus:border-gold-400 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-amber-200 font-medium mb-1.5">Admin Password</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-gold-400/60 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter seller password"
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-velvet-800 border border-gold-500/20 text-white placeholder-amber-200/30 focus:outline-none focus:border-gold-400 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-amber-200/50 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold shadow-lg hover:brightness-110 active:scale-[0.98] transition"
          >
            {loading ? 'Verifying...' : 'Access Seller Dashboard'}
          </button>
        </form>

      </div>
    </div>
  );
}
