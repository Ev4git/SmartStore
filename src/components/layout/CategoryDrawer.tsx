import React from 'react';
import {
  X,
  Package,
  Tv,
  Smartphone,
  Laptop,
  Refrigerator,
  Shirt,
  Sparkles,
  Home,
  Dumbbell,
  BookOpen,
  ShoppingBag,
  Watch,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface CategoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: string;
  onSelectCategory: (categoryName: string) => void;
}

export const CategoryDrawer: React.FC<CategoryDrawerProps> = ({
  isOpen,
  onClose,
  selectedCategory,
  onSelectCategory,
}) => {
  const { categories, products } = useApp();

  if (!isOpen) return null;

  const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    const iconClass = 'w-5 h-5';
    if (n.includes('mobile')) return <Smartphone className={iconClass} />;
    if (n.includes('computer') || n.includes('laptop')) return <Laptop className={iconClass} />;
    if (n.includes('electronic')) return <Tv className={iconClass} />;
    if (n.includes('appliance')) return <Refrigerator className={iconClass} />;
    if (n.includes('fashion')) return <Shirt className={iconClass} />;
    if (n.includes('beauty')) return <Sparkles className={iconClass} />;
    if (n.includes('home')) return <Home className={iconClass} />;
    if (n.includes('sport') || n.includes('fitness')) return <Dumbbell className={iconClass} />;
    if (n.includes('book') || n.includes('stationery')) return <BookOpen className={iconClass} />;
    if (n.includes('grocery')) return <ShoppingBag className={iconClass} />;
    if (n.includes('accessories')) return <Watch className={iconClass} />;
    return <Package className={iconClass} />;
  };

  const getProductCount = (categoryName: string) => {
    return products.filter(p => p.category.toLowerCase() === categoryName.toLowerCase()).length;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="absolute inset-y-0 left-0 max-w-full flex">
        <div className="w-screen max-w-sm bg-white shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
          
          {/* Header */}
          <div className="px-6 py-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-600/50 flex items-center justify-center text-white border border-indigo-400/30">
                <Layers className="w-5 h-5 text-indigo-200" />
              </div>
              <div>
                <h2 className="font-bold text-base leading-tight">Product Categories</h2>
                <p className="text-xs text-indigo-200">Explore department catalog</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Close Drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Category List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-1">
            {/* All Products option */}
            <button
              onClick={() => {
                onSelectCategory('');
                onClose();
              }}
              className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all ${
                selectedCategory === ''
                  ? 'bg-indigo-600 text-white font-bold shadow-md'
                  : 'hover:bg-slate-100 text-slate-800 font-medium'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    selectedCategory === '' ? 'bg-white/20 text-white' : 'bg-slate-100 text-indigo-600'
                  }`}
                >
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">All Products</div>
                  <div className={`text-xs ${selectedCategory === '' ? 'text-indigo-100' : 'text-slate-400'}`}>
                    Browse everything in stock
                  </div>
                </div>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  selectedCategory === '' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {products.length}
              </span>
            </button>

            <div className="my-2 border-t border-slate-100 px-3 py-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Departments
              </span>
            </div>

            {categories.map(cat => {
              const count = getProductCount(cat.name);
              const isSelected = selectedCategory === cat.name;

              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    onSelectCategory(cat.name);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all group ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-bold shadow-md'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-indigo-600 group-hover:bg-indigo-50'
                      }`}
                    >
                      {getCategoryIcon(cat.name)}
                    </div>
                    <div>
                      <div className="text-sm font-semibold leading-snug">{cat.name}</div>
                      <div
                        className={`text-[11px] truncate max-w-[170px] ${
                          isSelected ? 'text-indigo-100' : 'text-slate-400'
                        }`}
                      >
                        {cat.description}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {count}
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                        isSelected ? 'text-white' : 'text-slate-300'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer note */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
            <span>Synchronized with Inventory</span>
            <span className="font-semibold text-indigo-600">32 Items Active</span>
          </div>

        </div>
      </div>
    </div>
  );
};
