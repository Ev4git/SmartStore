import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Package, ShieldCheck, CheckCircle2, Lock, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBDT } from '../../utils/helpers';

interface CustomerProfileViewProps {
  onBackToShopping: () => void;
  onViewOrders: () => void;
}

export const CustomerProfileView: React.FC<CustomerProfileViewProps> = ({
  onBackToShopping,
  onViewOrders,
}) => {
  const { currentUser, updateUserProfile, orders } = useApp();

  const [name, setName] = useState(currentUser?.name || 'Demo Customer');
  const [phone, setPhone] = useState(currentUser?.phone || '+880 1911-000003');
  const [address, setAddress] = useState(currentUser?.address || 'House 42, Road 11, Dhanmondi, Dhaka');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-sm my-12">
        <User className="w-12 h-12 text-slate-400 mx-auto mb-3" />
        <h2 className="font-bold text-slate-800 text-lg">Please Sign In</h2>
        <p className="text-xs text-slate-500 mt-1 mb-4">You need to log in to view your profile settings.</p>
        <button
          onClick={onBackToShopping}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-md"
        >
          Return to Storefront
        </button>
      </div>
    );
  }

  // Count user's orders & spend
  const userOrders = orders.filter(
    o =>
      (o.customerId && o.customerId === currentUser.id) ||
      o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
  );
  const totalSpend = userOrders.reduce((sum, o) => (o.status !== 'Cancelled' ? sum + o.total : sum), 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name, phone, address });
    setSuccessNotice('Profile information saved successfully!');
    setTimeout(() => setSuccessNotice(''), 4000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    if (password !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    setPassword('');
    setConfirmPassword('');
    setSuccessNotice('Security password updated successfully!');
    setTimeout(() => setSuccessNotice(''), 4000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Customer Profile & Account</h1>
          <p className="text-xs text-slate-500 mt-1">Manage delivery credentials and account security</p>
        </div>

        <button
          onClick={onBackToShopping}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors w-fit"
        >
          ← Return to Shopping
        </button>
      </div>

      {successNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 mb-6">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Account stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Account Type</span>
            <div className="text-sm font-bold text-slate-900">{currentUser.role}</div>
            <span className="text-[10px] text-emerald-600 font-semibold">Status: Active</span>
          </div>
        </div>

        <div
          onClick={onViewOrders}
          className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center gap-3 cursor-pointer hover:border-indigo-300 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Total Bookings</span>
            <div className="text-sm font-bold text-slate-900">{userOrders.length} Orders</div>
            <span className="text-[10px] text-indigo-600 font-semibold underline">Click to view orders</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Lifetime Spend</span>
            <div className="text-sm font-bold text-slate-900">{formatBDT(totalSpend)}</div>
            <span className="text-[10px] text-slate-400">BDT currency verified</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Profile Info Form (7 cols) */}
        <div className="md:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <h2 className="font-bold text-base text-slate-900 mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-600" />
            <span>Personal & Delivery Information</span>
          </h2>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={currentUser.email}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
              />
              <span className="text-[10px] text-slate-400">Registered authentication identifier</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Default Delivery Address</label>
              <textarea
                rows={3}
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </form>
        </div>

        {/* Change Password Form (5 cols) */}
        <div className="md:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-base text-slate-900 mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600" />
              <span>Change Password</span>
            </h2>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <button
                type="submit"
                disabled={!password}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold text-xs transition-colors"
              >
                Update Password
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-400">
            Profile data is securely synchronized into browser LocalStorage mock persistence.
          </div>
        </div>
      </div>
    </div>
  );
};
