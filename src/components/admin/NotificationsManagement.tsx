import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  Package,
  ShoppingCart,
  Truck,
  Receipt,
  Layers,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationType } from '../../types';

export const NotificationsManagement: React.FC = () => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification } = useApp();

  const [typeFilter, setTypeFilter] = useState<string>('');
  const [search, setSearch] = useState('');

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'STOCK_LOW':
      case 'STOCK_OUT':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'NEW_ORDER':
        return <ShoppingCart className="w-4 h-4 text-indigo-500" />;
      case 'ORDER_CANCEL':
        return <AlertTriangle className="w-4 h-4 text-rose-500" />;
      case 'STOCK_ADD':
      case 'PURCHASE_RECEIVED':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'INVOICE_GENERATED':
        return <Receipt className="w-4 h-4 text-blue-500" />;
      default:
        return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  const filtered = notifications.filter(n => {
    const matchesType = typeFilter ? n.type === typeFilter : true;
    const matchesSearch =
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.message.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">System Alerts & Notifications</h1>
          <p className="text-xs text-slate-500 mt-1">
            Automated alerts triggered on low inventory, out-of-stock events, and customer order placement
          </p>
        </div>

        <button
          onClick={markAllNotificationsAsRead}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors w-fit"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Mark All as Read</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search notification messages..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white font-medium text-slate-700"
          >
            <option value="">All Alert Types</option>
            <option value="STOCK_OUT">Stock Out Warnings</option>
            <option value="STOCK_LOW">Low Stock Alerts</option>
            <option value="NEW_ORDER">Customer Orders</option>
            <option value="PURCHASE_RECEIVED">PO Received</option>
            <option value="INVOICE_GENERATED">POS Invoices</option>
            <option value="SYSTEM">System Notices</option>
          </select>
        </div>
      </div>

      {/* Notifications list */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-xs divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            No matching notifications found.
          </div>
        ) : (
          filtered.map(item => (
            <div
              key={item.id}
              className={`p-4 flex items-start justify-between gap-4 transition-colors rounded-2xl ${
                !item.read ? 'bg-indigo-50/40' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center shrink-0 mt-0.5">
                  {getNotificationIcon(item.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.message}</p>
                  <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                    {item.date}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!item.read && (
                  <button
                    onClick={() => markNotificationAsRead(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-white text-xs"
                    title="Mark as read"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white text-xs"
                  title="Delete notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
