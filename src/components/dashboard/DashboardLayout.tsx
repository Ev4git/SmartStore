import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  ShoppingCart,
  Users,
  Truck,
  FileText,
  Bell,
  Database,
  Settings,
  LogOut,
  ChevronRight,
  Store,
  Menu,
  X,
  ShieldCheck,
  Briefcase,
  AlertTriangle,
  Receipt,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export type DashboardTab =
  | 'dashboard'
  | 'products'
  | 'stock'
  | 'purchases'
  | 'orders'
  | 'pos_invoice'
  | 'suppliers'
  | 'customers'
  | 'users'
  | 'reports'
  | 'notifications'
  | 'backup'
  | 'settings';

interface DashboardLayoutProps {
  currentTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onReturnToStore: () => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  currentTab,
  onSelectTab,
  onReturnToStore,
  children,
}) => {
  const { currentUser, logout, notifications, markAllNotificationsAsRead } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const unreadNotifCount = notifications.filter(n => !n.read).length;
  const isAdmin = currentUser?.role === 'ADMIN';
  const isStaff = currentUser?.role === 'STAFF';

  // Navigation Items defined based on permissions
  const navItems = [
    { id: 'dashboard' as DashboardTab, label: 'Dashboard', icon: LayoutDashboard, role: 'ALL' },
    { id: 'products' as DashboardTab, label: 'Products Catalog', icon: Package, role: 'ALL' },
    { id: 'stock' as DashboardTab, label: 'Stock Management', icon: Layers, role: 'ALL' },
    // Staff gets POS Sales Invoice
    { id: 'pos_invoice' as DashboardTab, label: 'Sales Invoice (POS)', icon: Receipt, role: 'ALL' },
    { id: 'orders' as DashboardTab, label: 'Customer Orders', icon: ShoppingCart, role: 'ALL' },
    { id: 'purchases' as DashboardTab, label: 'Purchase Orders', icon: Truck, role: 'ALL' },
    { id: 'suppliers' as DashboardTab, label: 'Suppliers', icon: ShoppingBag, role: 'ALL' },
    { id: 'customers' as DashboardTab, label: 'Customers', icon: Users, role: 'ALL' },
    { id: 'reports' as DashboardTab, label: 'Reports & Analytics', icon: FileText, role: 'ALL' },
    // Admin only items
    { id: 'users' as DashboardTab, label: 'User Management', icon: ShieldCheck, role: 'ADMIN' },
    { id: 'notifications' as DashboardTab, label: 'Notifications', icon: Bell, badge: unreadNotifCount, role: 'ALL' },
    { id: 'backup' as DashboardTab, label: 'Backup & Restore', icon: Database, role: 'ADMIN' },
    { id: 'settings' as DashboardTab, label: 'System Settings', icon: Settings, role: isAdmin ? 'ADMIN' : 'STAFF' },
  ];

  // Filter items for staff vs admin
  const visibleNav = navItems.filter(item => {
    if (item.role === 'ADMIN') return isAdmin;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileSidebarOpen(prev => !prev)}
            className="p-2 rounded-lg bg-slate-800 text-slate-200"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="font-black text-sm">Smart Inventory System</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReturnToStore}
            className="px-2.5 py-1 rounded-md bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1"
          >
            <Store className="w-3.5 h-3.5" /> Storefront
          </button>
        </div>
      </div>

      {/* Sidebar for Desktop & Mobile drawer */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-slate-950 text-slate-300 z-40 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand header */}
          <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-extrabold text-sm text-white tracking-tight">Smart Inventory</h1>
                <p className="text-[10px] text-indigo-400 font-medium tracking-wide">
                  {isAdmin ? 'ADMIN CONTROL PANEL' : 'STAFF POS & WAREHOUSE'}
                </p>
              </div>
            </div>
          </div>

          {/* User profile card */}
          <div className="p-3 mx-3 my-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-xs ${
                isAdmin ? 'bg-purple-600' : 'bg-blue-600'
              }`}
            >
              {currentUser?.name.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-xs text-white truncate">{currentUser?.name || 'Operator'}</div>
              <div className="text-[10px] text-slate-400 truncate">{currentUser?.email}</div>
              <span
                className={`inline-block text-[9px] font-bold px-1.5 py-0.2 rounded mt-0.5 ${
                  isAdmin ? 'bg-purple-900/60 text-purple-300' : 'bg-blue-900/60 text-blue-300'
                }`}
              >
                {currentUser?.role || 'STAFF'}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="px-3 py-1 space-y-0.5 overflow-y-auto max-h-[calc(100vh-270px)] scrollbar-thin">
            {visibleNav.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions: Storefront & Logout */}
        <div className="p-3 border-t border-slate-800/80 space-y-1 bg-slate-950">
          <button
            onClick={onReturnToStore}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-400 hover:bg-indigo-950/60 hover:text-indigo-300 transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>Open Customer Storefront</span>
          </button>

          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top bar on Desktop */}
        <header className="hidden md:flex bg-white border-b border-slate-200 px-6 py-3 items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {isAdmin ? 'ADMINISTRATIVE WORKSPACE' : 'OPERATIONAL DASHBOARD'}
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-sm font-black text-slate-800 capitalize">
              {currentTab.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick storefront button */}
            <button
              onClick={onReturnToStore}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-indigo-600" />
              <span>View Customer Storefront</span>
            </button>

            {/* Notification bell dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(prev => !prev)}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors relative"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full" />
                )}
              </button>

              {notifDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-40 animate-in fade-in zoom-in-95">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="font-bold text-xs text-slate-800">
                        System Notifications ({unreadNotifCount} unread)
                      </div>
                      <button
                        onClick={markAllNotificationsAsRead}
                        className="text-[10px] text-indigo-600 font-bold hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 py-1">
                      {notifications.slice(0, 6).map(n => (
                        <div key={n.id} className={`py-2 px-1 text-xs ${!n.read ? 'bg-indigo-50/50 rounded-lg' : ''}`}>
                          <div className="font-semibold text-slate-900 flex justify-between">
                            <span>{n.title}</span>
                            <span className="text-[10px] text-slate-400 font-normal">{n.date.split(' ')[1]}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{n.message}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setNotifDropdownOpen(false);
                        onSelectTab('notifications');
                      }}
                      className="w-full mt-2 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 text-center transition-colors block"
                    >
                      View All Notifications
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Role indicator */}
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                isAdmin
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : 'bg-blue-100 text-blue-700 border border-blue-200'
              }`}
            >
              {currentUser?.role}
            </span>
          </div>
        </header>

        {/* Content body */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};
