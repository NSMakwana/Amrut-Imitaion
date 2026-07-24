import React from 'react';
import { Users, Phone, Mail, Heart, Calendar, Crown } from 'lucide-react';

export default function AdminUserList({ users }) {
  const totalWishlistItems = users.reduce((sum, u) => sum + (u.wishlist_count || 0), 0);

  return (
    <div className="space-y-6">

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-velvet-800/50 border border-gold-500/15 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gold-500/20 flex items-center justify-center text-gold-300">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-amber-200/60 uppercase font-medium tracking-wider">Total Customers</p>
            <p className="font-serif text-2xl font-bold text-gold-gradient">{users.length}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-velvet-800/50 border border-gold-500/15 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-300">
            <Heart className="w-5 h-5 fill-rose-400" />
          </div>
          <div>
            <p className="text-[11px] text-amber-200/60 uppercase font-medium tracking-wider">Total Wishlist Saves</p>
            <p className="font-serif text-2xl font-bold text-rose-400">{totalWishlistItems}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-velvet-800/50 border border-gold-500/15 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-300">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-amber-200/60 uppercase font-medium tracking-wider">Top Wishlist User</p>
            <p className="font-serif text-base font-bold text-emerald-300 truncate">
              {users.length > 0
                ? [...users].sort((a, b) => (b.wishlist_count || 0) - (a.wishlist_count || 0))[0]?.name || '—'
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl bg-velvet-800/40 border border-gold-500/15 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-velvet-900/90 text-amber-200/60 border-b border-gold-500/20 uppercase tracking-wider text-[10px]">
                <th className="p-4">Customer Name</th>
                <th className="p-4">Phone / Email</th>
                <th className="p-4">Role</th>
                <th className="p-4 text-center">
                  <span className="flex items-center gap-1 justify-center">
                    <Heart className="w-3 h-3 fill-rose-400 text-rose-400" />
                    Wishlist Items
                  </span>
                </th>
                <th className="p-4">Registered On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-500/10 text-white">
              {users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-amber-200/50 italic">
                    No customers registered yet. Once buyers sign up, they'll appear here!
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-velvet-800/50 transition">
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-600 to-amber-500 flex items-center justify-center text-velvet-900 font-bold text-xs shrink-0">
                          {user.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <span className="font-semibold text-gold-300">{user.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-amber-200/80">
                        {user.email_or_phone?.includes('@') ? (
                          <Mail className="w-3 h-3 text-gold-400/60 shrink-0" />
                        ) : (
                          <Phone className="w-3 h-3 text-gold-400/60 shrink-0" />
                        )}
                        <span>{user.email_or_phone}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-gold-500/10 text-gold-300 border border-gold-500/20">
                        {user.role || 'customer'}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                        user.wishlist_count > 0
                          ? 'bg-rose-950 text-rose-300 border border-rose-500/30'
                          : 'bg-velvet-800 text-amber-200/40 border border-gold-500/10'
                      }`}>
                        {user.wishlist_count || 0} items
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-amber-200/60">
                        <Calendar className="w-3 h-3 text-gold-400/40 shrink-0" />
                        <span>{new Date(user.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric'
                        })}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
