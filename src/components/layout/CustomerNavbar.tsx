import React, { useState } from 'react';
import {
  Menu,
  Search,
  ShoppingCart,
  Heart,
  User,
  ShieldCheck,
  Briefcase,
  LogOut,
  ChevronDown,
  Package,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBDT } from '../../utils/helpers';

interface CustomerNavbarProps {
  onOpenCategories: () => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenAuth: (defaultTab?: 'login' | 'register', presetRole?: 'CUSTOMER' | 'STAFF' | 'ADMIN') => void;
  onOpenProfile: () => void;
  onOpenMyOrders: () => void;
  onGoToDashboard: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (c: string) => void;
  onLogoClick: () => void;
}

export const CustomerNavbar: React.FC<CustomerNavbarProps> = ({
  onOpenCategories,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  onOpenProfile,
  onOpenMyOrders,
  onGoToDashboard,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  onLogoClick,
}) => {
  const { currentUser, logout, cart, wishlist, categories } = useApp();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const wishlistCount = wishlist.length;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Main navigation row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-3 sm:gap-6">
          
          {/* Left: Hamburger category toggle & Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenCategories}
              aria-label="Open Categories Drawer"
              className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors flex items-center gap-1.5 font-medium text-sm"
              title="Browse Categories"
            >
              <Menu className="w-5 h-5 text-indigo-600" />
              <span className="hidden md:inline">Categories</span>
            </button>

            {/* Logo */}
            <button
              onClick={onLogoClick}
              className="flex items-center gap-2.5 text-left focus:outline-hidden group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">SmartStore</span>
                  <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-1.5 py-0.5 rounded tracking-wide">SYNC</span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium hidden sm:block -mt-1">Inventory & Retail System</p>
              </div>
            </button>
          </div>

          {/* Center: Search Bar */}
          <div className="flex-1 max-w-2xl mx-1 sm:mx-4">
            <div className="relative flex items-center">
              <div className="absolute left-3 text-slate-400 pointer-events-none">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="Search products by name, brand, model, SKU or category..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-24 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all placeholder:text-slate-400 text-slate-800"
              />
              {selectedCategory && (
                <div className="absolute right-2 flex items-center gap-1">
                  <span className="text-[11px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-medium hidden sm:inline-block truncate max-w-[100px]">
                    {selectedCategory}
                  </span>
                  <button
                    onClick={() => setSelectedCategory('')}
                    className="text-slate-400 hover:text-slate-600 text-xs px-1"
                    title="Clear category filter"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Wishlist, Cart & Account Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Wishlist */}
            <button
              onClick={onOpenWishlist}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 relative transition-colors"
              title="My Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-2 p-2 sm:px-3 sm:py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors border border-indigo-200"
              title="Shopping Cart"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-indigo-600" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-indigo-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-[10px] text-indigo-500 font-semibold leading-tight">CART</span>
                <span className="text-xs font-bold leading-tight">{formatBDT(cartSubtotal)}</span>
              </div>
            </button>

            {/* Account Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setAccountMenuOpen(prev => !prev)}
                className="flex items-center gap-1.5 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors text-sm font-medium"
              >
                <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                  {currentUser ? currentUser.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                </div>
                <span className="hidden sm:inline max-w-[90px] truncate">
                  {currentUser ? currentUser.name.split(' ')[0] : 'Account'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Dropdown Menu */}
              {accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAccountMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    {currentUser ? (
                      <div>
                        {/* Logged in header */}
                        <div className="px-4 py-2.5 border-b border-slate-100">
                          <p className="text-xs text-slate-400 font-medium">Signed in as</p>
                          <p className="text-sm font-bold text-slate-900 truncate">{currentUser.name}</p>
                          <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                          <div className="mt-1.5">
                            <span
                              className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                currentUser.role === 'ADMIN'
                                  ? 'bg-purple-100 text-purple-700'
                                  : currentUser.role === 'STAFF'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {currentUser.role} ROLE
                            </span>
                          </div>
                        </div>

                        {/* Customer navigation items */}
                        <div className="py-1">
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              onOpenProfile();
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <User className="w-4 h-4 text-slate-400" /> My Profile
                          </button>
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              onOpenMyOrders();
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <Package className="w-4 h-4 text-slate-400" /> My Orders
                          </button>
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              onOpenWishlist();
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <Heart className="w-4 h-4 text-slate-400" /> Wishlist ({wishlistCount})
                          </button>
                        </div>

                        {/* Dashboard links if permitted */}
                        {(currentUser.role === 'ADMIN' || currentUser.role === 'STAFF') && (
                          <div className="py-1 border-t border-slate-100 bg-indigo-50/50">
                            <button
                              onClick={() => {
                                setAccountMenuOpen(false);
                                onGoToDashboard();
                              }}
                              className="w-full text-left px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100/60 flex items-center gap-2"
                            >
                              <Layers className="w-4 h-4 text-indigo-600" /> Go to {currentUser.role} Dashboard
                            </button>
                          </div>
                        )}

                        {/* Logout */}
                        <div className="py-1 border-t border-slate-100">
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              logout();
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                          >
                            <LogOut className="w-4 h-4 text-red-500" /> Sign Out
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Guest View */
                      <div>
                        <div className="px-4 py-2 border-b border-slate-100">
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Account Portal</p>
                          <p className="text-xs text-slate-500 mt-0.5">Log in to track orders or manage inventory</p>
                        </div>

                        <div className="py-1">
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              onOpenAuth('login', 'CUSTOMER');
                            }}
                            className="w-full text-left px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 flex items-center gap-2.5"
                          >
                            <User className="w-4 h-4 text-emerald-600" /> Customer Login
                          </button>
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              onOpenAuth('login', 'STAFF');
                            }}
                            className="w-full text-left px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 flex items-center gap-2.5"
                          >
                            <Briefcase className="w-4 h-4 text-blue-600" /> Staff Login
                          </button>
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              onOpenAuth('login', 'ADMIN');
                            }}
                            className="w-full text-left px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 flex items-center gap-2.5"
                          >
                            <ShieldCheck className="w-4 h-4 text-purple-600" /> Admin Login
                          </button>
                        </div>

                        <div className="py-1 border-t border-slate-100">
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              onOpenAuth('register');
                            }}
                            className="w-full text-left px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 flex items-center gap-2"
                          >
                            Create New Account
                          </button>
                        </div>

                        {/* Demo Accounts Quick Peek */}
                        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700 mb-1">Demo Credentials:</p>
                          <p>• Admin: admin@inventory.com / admin123</p>
                          <p>• Staff: staff@inventory.com / staff123</p>
                          <p>• Customer: customer@inventory.com / customer123</p>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

        {/* Category Quick Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1 scrollbar-none text-xs">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all ${
              selectedCategory === ''
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Products
          </button>
          {categories.slice(0, 8).map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all ${
                selectedCategory === cat.name
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
          <button
            onClick={onOpenCategories}
            className="px-2.5 py-1 text-indigo-600 font-semibold hover:underline whitespace-nowrap flex items-center gap-1"
          >
            + More
          </button>
        </div>
      </div>
    </header>
  );
};
