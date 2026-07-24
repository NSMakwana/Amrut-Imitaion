import React from 'react';
import { Layers, Sparkles, Gem, Crown, Circle } from 'lucide-react';

export default function CategoryBar({ categories, selectedCategory, setSelectedCategory }) {
  const getCategoryIcon = (iconName) => {
    switch (iconName) {
      case 'crown': return <Crown className="w-4 h-4" />;
      case 'gem': return <Gem className="w-4 h-4" />;
      case 'circle': return <Circle className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div className="py-6 px-4 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {/* All Products Tab */}
        <button
          onClick={() => setSelectedCategory(null)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition border ${
            selectedCategory === null
              ? "bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold border-gold-400 shadow-md shadow-gold-500/10"
              : "bg-velvet-800/80 text-amber-200/80 border-gold-500/20 hover:border-gold-500/50 hover:text-white"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Collection</span>
        </button>

        {/* Dynamic Categories */}
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition border ${
                isSelected
                  ? "bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold border-gold-400 shadow-md shadow-gold-500/10"
                  : "bg-velvet-800/80 text-amber-200/80 border-gold-500/20 hover:border-gold-500/50 hover:text-white"
              }`}
            >
              {getCategoryIcon(cat.icon)}
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
