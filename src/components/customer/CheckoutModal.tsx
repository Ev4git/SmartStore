import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Truck,
  Building2,
  CreditCard,
  Banknote,
  Smartphone,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Package,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBDT } from '../../utils/helpers';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (orderId: string) => void;
  onOpenAuth: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderSuccess,
  onOpenAuth,
}) => {
  const { cart, currentUser, placeOrder, settings } = useApp();

  // Form states
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [deliveryMethod, setDeliveryMethod] = useState<'Home Delivery' | 'Receive from Showroom'>('Home Delivery');
  const [deliveryAddress, setDeliveryAddress] = useState(currentUser?.address || '');
  const [showroomLocation, setShowroomLocation] = useState(settings.showrooms[0] || 'Dhaka Showroom - Banani Road 11');
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'bKash' | 'Pay at Showroom'>('Cash on Delivery');
  const [bkashPhone, setBkashPhone] = useState('');
  const [bkashTxnId, setBkashTxnId] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  // UI state
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);

  // Sync currentUser if changes
  useEffect(() => {
    if (currentUser) {
      if (!customerName) setCustomerName(currentUser.name);
      if (!customerEmail) setCustomerEmail(currentUser.email);
      if (!customerPhone && currentUser.phone) setCustomerPhone(currentUser.phone);
      if (!deliveryAddress && currentUser.address) setDeliveryAddress(currentUser.address);
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = deliveryMethod === 'Receive from Showroom' ? 0 : settings.defaultDeliveryFee;
  const total = subtotal + deliveryFee;

  // Auto generate demo bKash transaction id
  const handleAutoGenerateBkash = () => {
    setBkashPhone('01711' + Math.floor(100000 + Math.random() * 900000));
    const chars = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let txn = '9K';
    for (let i = 0; i < 8; i++) {
      txn += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setBkashTxnId(txn);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Validations
    if (!customerName.trim()) {
      setErrorMessage('Please enter customer full name.');
      return;
    }
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMessage('Please provide a valid contact phone number.');
      return;
    }

    if (deliveryMethod === 'Home Delivery' && !deliveryAddress.trim()) {
      setErrorMessage('Please provide the physical delivery address.');
      return;
    }

    if (paymentMethod === 'bKash') {
      if (!bkashPhone.trim()) {
        setErrorMessage('Please provide the bKash sender mobile number.');
        return;
      }
      if (!bkashTxnId.trim() || bkashTxnId.trim().length < 6) {
        setErrorMessage('Please enter the 10-character bKash Transaction ID.');
        return;
      }
    }

    setIsSubmitting(true);

    // Call placeOrder in AppContext
    const result = placeOrder({
      customerName,
      customerEmail,
      customerPhone,
      deliveryMethod,
      deliveryAddress: deliveryMethod === 'Home Delivery' ? deliveryAddress : `${showroomLocation} Pickup Desk`,
      showroomLocation: deliveryMethod === 'Receive from Showroom' ? showroomLocation : undefined,
      paymentMethod,
      bkashPhone: paymentMethod === 'bKash' ? bkashPhone : undefined,
      bkashTxnId: paymentMethod === 'bKash' ? bkashTxnId : undefined,
      notes: orderNotes,
    });

    setIsSubmitting(false);

    if (result.success && result.orderId) {
      setCompletedOrderId(result.orderId);
    } else {
      setErrorMessage(result.message || 'Failed to place order.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={() => {
          if (!completedOrderId) onClose();
        }}
      />

      <div className="flex min-h-full items-center justify-center p-3 sm:p-6 text-center">
        <div className="relative w-full max-w-3xl transform rounded-3xl bg-white text-left shadow-2xl transition-all overflow-hidden my-6 animate-in zoom-in-95 duration-200">
          
          {/* If Order is Complete: Show Order Success View */}
          {completedOrderId ? (
            <div className="p-8 sm:p-10 text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-12 h-12" />
              </div>

              <div>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider">
                  Order Successfully Placed
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                  Thank You for Your Order!
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Your order has been recorded in the system and warehouse stock has been reserved.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left max-w-lg mx-auto space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Order Reference ID:</span>
                  <span className="font-mono font-black text-indigo-700 text-sm">
                    #{completedOrderId}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Recipient:</span>
                  <span className="font-bold text-slate-800">{customerName}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Delivery Method:</span>
                  <span className="font-bold text-slate-800">{deliveryMethod}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Payment Method:</span>
                  <span className="font-bold text-slate-800">{paymentMethod}</span>
                </div>
                <div className="flex justify-between items-center pt-1 text-sm">
                  <span className="font-bold text-slate-900">Total BDT Charged:</span>
                  <span className="font-black text-emerald-700">{formatBDT(total)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                <button
                  onClick={() => {
                    onOrderSuccess(completedOrderId);
                    onClose();
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all"
                >
                  View in My Orders
                </button>
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            /* Checkout Form View */
            <div>
              {/* Header */}
              <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Checkout & Order Placement</h2>
                    <p className="text-xs text-slate-300">Complete delivery and payment details</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handlePlaceOrder} className="p-6 sm:p-8 space-y-6">
                {errorMessage && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Section 1: Customer Contact Information */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      1. Customer Information
                    </h3>
                    {!currentUser && (
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Already have an account? Sign In
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={e => setCustomerName(e.target.value)}
                        placeholder="e.g. Tanvir Hossain"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={e => setCustomerEmail(e.target.value)}
                        placeholder="e.g. tanvir@gmail.com"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={e => setCustomerPhone(e.target.value)}
                        placeholder="+880 17XX-XXXXXX"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Delivery Method */}
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    2. Delivery Option
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`p-3.5 rounded-xl border cursor-pointer flex items-start gap-3 transition-all ${
                        deliveryMethod === 'Home Delivery'
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === 'Home Delivery'}
                        onChange={() => setDeliveryMethod('Home Delivery')}
                        className="mt-0.5 text-indigo-600"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                          <Truck className="w-4 h-4 text-indigo-600" />
                          <span>Home Delivery</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Standard courier doorstep delivery across Dhaka & countrywide (+৳120).
                        </p>
                      </div>
                    </label>

                    <label
                      className={`p-3.5 rounded-xl border cursor-pointer flex items-start gap-3 transition-all ${
                        deliveryMethod === 'Receive from Showroom'
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === 'Receive from Showroom'}
                        onChange={() => setDeliveryMethod('Receive from Showroom')}
                        className="mt-0.5 text-indigo-600"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                          <Building2 className="w-4 h-4 text-emerald-600" />
                          <span>Receive from Showroom (Free)</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Pick up directly from your nearest outlet desk at zero delivery charge.
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Showroom location dropdown if showroom pickup */}
                  {deliveryMethod === 'Receive from Showroom' ? (
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Select Showroom Branch for Pickup:
                      </label>
                      <select
                        value={showroomLocation}
                        onChange={e => setShowroomLocation(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
                      >
                        {settings.showrooms.map(room => (
                          <option key={room} value={room}>
                            {room}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    /* Home delivery address */
                    <div className="mt-3">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Street Delivery Address *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={deliveryAddress}
                        onChange={e => setDeliveryAddress(e.target.value)}
                        placeholder="House no, Road no, Area, Ward/Thana, City (e.g. House 14, Road 5, Dhanmondi, Dhaka)"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                      />
                    </div>
                  )}
                </div>

                {/* Section 3: Payment Method */}
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    3. Payment Method
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label
                      className={`p-3.5 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                        paymentMethod === 'Cash on Delivery'
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'Cash on Delivery'}
                          onChange={() => setPaymentMethod('Cash on Delivery')}
                          className="text-indigo-600"
                        />
                        <Banknote className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-xs text-slate-900">Cash on Delivery</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 pl-5">
                        Pay cash upon parcel arrival.
                      </p>
                    </label>

                    <label
                      className={`p-3.5 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                        paymentMethod === 'bKash'
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'bKash'}
                          onChange={() => setPaymentMethod('bKash')}
                          className="text-indigo-600"
                        />
                        <Smartphone className="w-4 h-4 text-pink-600" />
                        <span className="font-bold text-xs text-slate-900">bKash (Demo)</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 pl-5">
                        Mobile banking simulation.
                      </p>
                    </label>

                    <label
                      className={`p-3.5 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                        paymentMethod === 'Pay at Showroom'
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'Pay at Showroom'}
                          onChange={() => setPaymentMethod('Pay at Showroom')}
                          className="text-indigo-600"
                        />
                        <CreditCard className="w-4 h-4 text-indigo-600" />
                        <span className="font-bold text-xs text-slate-900">Pay at Showroom</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 pl-5">
                        Pay by card/cash during pickup.
                      </p>
                    </label>
                  </div>

                  {/* bKash Demo Fields */}
                  {paymentMethod === 'bKash' && (
                    <div className="mt-3 p-4 rounded-2xl bg-pink-50/50 border border-pink-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-pink-600" />
                          <span className="text-xs font-bold text-pink-900">bKash Payment Interface (Simulation)</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleAutoGenerateBkash}
                          className="text-[11px] font-bold text-pink-700 bg-pink-100 hover:bg-pink-200 px-2.5 py-1 rounded-md transition-colors"
                        >
                          Auto-Fill Demo Txn
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-600 leading-snug">
                        Merchant Account: <strong className="font-mono text-slate-900">01799-880011</strong>. Send <strong>{formatBDT(total)}</strong> then enter your transaction ID below.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Your bKash Wallet Number *
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="01XXXXXXXXX"
                            value={bkashPhone}
                            onChange={e => setBkashPhone(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-lg border border-pink-300 focus:outline-hidden focus:border-pink-600 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            bKash Transaction ID (TxnID) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 9K8J7H6G5F"
                            value={bkashTxnId}
                            onChange={e => setBkashTxnId(e.target.value.toUpperCase())}
                            className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-pink-300 focus:outline-hidden focus:border-pink-600 bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 4: Order Summary Table */}
                <div className="pt-2 border-t border-slate-200">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Order Summary ({cart.length} items)
                  </h3>

                  <div className="max-h-40 overflow-y-auto space-y-2 pr-1 mb-3">
                    {cart.map(item => (
                      <div
                        key={item.product.id}
                        className="flex items-center justify-between text-xs py-1 border-b border-slate-100"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-md overflow-hidden bg-slate-100 shrink-0">
                            <ImageWithFallback
                              src={item.product.image}
                              alt={item.product.name}
                              category={item.product.category}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800 line-clamp-1 max-w-[280px]">
                              {item.product.name}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Qty: {item.quantity} × {formatBDT(item.product.price)}
                            </span>
                          </div>
                        </div>
                        <span className="font-bold text-slate-900">
                          {formatBDT(item.product.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal:</span>
                      <span className="font-semibold">{formatBDT(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery Charge:</span>
                      <span className="font-semibold">
                        {deliveryFee === 0 ? 'FREE (Showroom)' : formatBDT(deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-black text-slate-900 pt-1 border-t border-slate-200">
                      <span>Total Payable:</span>
                      <span className="text-indigo-600">{formatBDT(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/25 transition-all disabled:opacity-50"
                  >
                    <span>{isSubmitting ? 'Allocating Inventory...' : 'PLACE ORDER NOW'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] text-center text-slate-400 mt-2">
                    Clicking Place Order reserves warehouse stock and creates inventory transaction log.
                  </p>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
