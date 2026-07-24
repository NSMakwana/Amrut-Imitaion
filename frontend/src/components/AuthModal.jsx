import React, { useState } from 'react';
import { X, UserPlus, LogIn, Sparkles, User, Lock, Mail } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ onClose, onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!name || !emailOrPhone || !password) {
          setError("All fields are required.");
          setLoading(false);
          return;
        }
        await api.register({ name, email_or_phone: emailOrPhone, password });
        // Automatically login after register
        const loginRes = await api.login({ email_or_phone: emailOrPhone, password });
        onAuthSuccess(loginRes.data.user);
      } else {
        if (!emailOrPhone || !password) {
          setError("Please enter your email/phone and password.");
          setLoading(false);
          return;
        }
        const res = await api.login({ email_or_phone: emailOrPhone, password });
        onAuthSuccess(res.data.user);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || "Authentication failed. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-velvet-900 border border-gold-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-velvet-800 text-amber-200 hover:text-white hover:bg-gold-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Tabs */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1 text-xs font-semibold text-gold-400 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> Customer Account
          </div>
          <h3 className="font-serif text-2xl font-bold text-gold-gradient">
            {isRegister ? "Create Customer Account" : "Sign In to Amrut Imitation"}
          </h3>
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-velvet-800/80 rounded-2xl p-1 border border-gold-500/20 text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setIsRegister(false); setError(''); }}
            className={`flex-1 py-2.5 rounded-xl transition ${!isRegister ? 'bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold shadow' : 'text-amber-200/60 hover:text-white'}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setIsRegister(true); setError(''); }}
            className={`flex-1 py-2.5 rounded-xl transition ${isRegister ? 'bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold shadow' : 'text-amber-200/60 hover:text-white'}`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-center font-medium">
              {error}
            </div>
          )}

          {isRegister && (
            <div>
              <label className="block text-amber-200 font-medium mb-1">Full Name</label>
              <div className="relative flex items-center">
                <User className="absolute left-3 w-4 h-4 text-gold-400/60 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nency Patel"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:outline-none focus:border-gold-400"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-amber-200 font-medium mb-1">Mobile Phone or Email</label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3 w-4 h-4 text-gold-400/60 pointer-events-none" />
              <input
                type="text"
                required
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder="e.g. 9876543210 or nency@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:outline-none focus:border-gold-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-amber-200 font-medium mb-1">Password</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-gold-400/60 pointer-events-none" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:outline-none focus:border-gold-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-gold-600 via-amber-500 to-gold-600 text-velvet-900 font-bold text-xs shadow-xl hover:brightness-110 active:scale-[0.98] transition"
          >
            {loading ? "Please wait..." : (isRegister ? "Create Account" : "Sign In")}
          </button>

        </form>

      </div>
    </div>
  );
}
