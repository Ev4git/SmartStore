import React from 'react';
import { ShoppingBag, ArrowRight, ShieldCheck, Zap, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface HeroBannerProps {
  onExplore: () => void;
  onSpecialOffers: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onExplore, onSpecialOffers }) => {
  const { products } = useApp();

  const totalStockUnits = products.reduce((acc, p) => acc + p.stock, 0);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white shadow-2xl mb-8 border border-slate-800">
      {/* Background glowing decorations */}
      <div className="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-16 w-80 h-80 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />

      <div className="relative px-6 py-12 sm:px-12 sm:py-16 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left content: 7 cols */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Smart Inventory & Automated Warehouse Sync</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Premium Shopping with <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                Live Inventory Intelligence
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Explore 30+ premium electronics, fashion, computing and home living essentials. Every order allocates warehouse inventory in real time with BDT (৳) pricing and showroom pickup options.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onExplore}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Browse Products</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onSpecialOffers}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 backdrop-blur-xs transition-all hover:scale-[1.02] active:scale-95"
              >
                Special Offers & Deals
              </button>
            </div>

            {/* Micro badges */}
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-slate-300 border-t border-slate-800/80">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Genuine Brand Warranty</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Instant Stock Deduction</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-400" />
                <span>Dhaka, Uttara & Mirpur Hubs</span>
              </div>
            </div>
          </div>

          {/* Right interactive card: 5 cols */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Live Inventory Metrics</span>
                </div>
                <span className="text-[11px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-mono">
                  Synced
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/50">
                  <span className="text-[11px] text-slate-400 font-medium">Catalog Items</span>
                  <div className="text-2xl font-black text-white mt-0.5">{products.length}</div>
                  <span className="text-[10px] text-emerald-400">12 Departments</span>
                </div>

                <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/50">
                  <span className="text-[11px] text-slate-400 font-medium">Available Units</span>
                  <div className="text-2xl font-black text-white mt-0.5">{totalStockUnits}</div>
                  <span className="text-[10px] text-indigo-400">Live in Warehouse</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
