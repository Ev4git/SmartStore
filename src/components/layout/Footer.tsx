import React from 'react';
import { Package, ShieldCheck, Truck, RefreshCw, Phone, Mail, MapPin, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Value props banner */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-12 border-b border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Fast Home & Showroom Delivery</h4>
              <p className="text-xs text-slate-400 mt-1">Delivery across Dhaka and all divisional hubs in Bangladesh.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Genuine & Verified Stock</h4>
              <p className="text-xs text-slate-400 mt-1">100% authentic products directly linked to warehouse inventory.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Dynamic Real-Time Stock</h4>
              <p className="text-xs text-slate-400 mt-1">Inventory counts adjust automatically on purchase and cancellation.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Showroom Pickup Points</h4>
              <p className="text-xs text-slate-400 mt-1">Pick up directly from Banani, Uttara, or Mirpur showrooms.</p>
            </div>
          </div>
        </div>

        {/* 4 Column Info */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-10 border-b border-slate-800 text-sm">
          {/* Brand info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Package className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg text-white">SmartStore BD</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              An intelligent enterprise system bridging real-time warehouse inventory management with customer e-commerce shopping.
            </p>
            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Level 5, Innovation Hub, Banani Road 11, Dhaka</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+880 9610-009988 / +880 1711-000001</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>support@smartinventory.com.bd</span>
              </div>
            </div>
          </div>

          {/* Showroom Outlets */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Showroom Outlets</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
                <p className="font-semibold text-slate-200">Dhaka Banani Showroom</p>
                <p className="text-[11px] text-slate-400">Road 11, Block D, Banani (10 AM - 9 PM)</p>
              </li>
              <li className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
                <p className="font-semibold text-slate-200">Uttara Flagship Hub</p>
                <p className="text-[11px] text-slate-400">Sector 3, Jashimuddin Avenue (10 AM - 9 PM)</p>
              </li>
              <li className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
                <p className="font-semibold text-slate-200">Mirpur Showroom</p>
                <p className="text-[11px] text-slate-400">Mirpur 10 Roundabout (10 AM - 9 PM)</p>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">System Navigation</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Customer Shopping Catalog</li>
              <li>Real-time Stock Inquiry</li>
              <li>Point of Sale (POS) Invoicing</li>
              <li>Warehouse Inventory Replenishment</li>
              <li>Purchase Order Management</li>
              <li>Profit & Loss Reports</li>
              <li>System Data Backup & Snapshot</li>
            </ul>
          </div>

          {/* Demonstration Notice & Demo credentials */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Academic Prototype Demo</h4>
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs space-y-2">
              <p className="text-indigo-300 font-semibold">Faculty / Teacher Evaluation</p>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                This project features live multi-role authentication (Admin, Staff, Customer), complete ER/DFD process compliance, BDT currency calculation, and auto inventory stock synchronization.
              </p>
              <div className="pt-2 border-t border-slate-700 text-[11px] space-y-1 text-slate-300">
                <p><span className="text-amber-400 font-medium">Admin:</span> admin@inventory.com</p>
                <p><span className="text-blue-400 font-medium">Staff:</span> staff@inventory.com</p>
                <p><span className="text-emerald-400 font-medium">Customer:</span> customer@inventory.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© 2026 Smart Inventory Prototype System. Designed for university software architecture presentation.</p>
          <div className="flex items-center gap-2">
            <span>Powered by React + TypeScript + LocalStorage Database</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
