import React, { useState } from 'react';
import {
  Package,
  Calendar,
  CreditCard,
  Truck,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronDown,
  ChevronUp,
  Printer,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBDT, getOrderStatusBadgeClass } from '../../utils/helpers';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface MyOrdersViewProps {
  onBackToShopping: () => void;
}

export const MyOrdersView: React.FC<MyOrdersViewProps> = ({ onBackToShopping }) => {
  const { orders, currentUser, cancelOrder } = useApp();
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Filter orders for logged in user or show all customer orders if guest/demo
  const userOrders = currentUser
    ? orders.filter(
        o =>
          (o.customerId && o.customerId === currentUser.id) ||
          o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
      )
    : orders;

  const toggleExpand = (id: string) => {
    setExpandedOrderId(prev => (prev === id ? null : id));
  };

  const handleCancelClick = (orderId: string) => {
    setConfirmCancelId(orderId);
  };

  const handleConfirmCancel = (orderId: string) => {
    const result = cancelOrder(orderId);
    setConfirmCancelId(null);
    if (result.success) {
      setFeedbackMessage({ text: result.message, type: 'success' });
    } else {
      setFeedbackMessage({ text: result.message, type: 'error' });
    }

    setTimeout(() => {
      setFeedbackMessage(null);
    }, 5000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">My Customer Orders</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track order delivery status, view items and manage cancellable bookings
          </p>
        </div>

        <button
          onClick={onBackToShopping}
          className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs border border-indigo-200 transition-colors w-fit"
        >
          ← Return to Shopping Catalog
        </button>
      </div>

      {/* Feedback banner */}
      {feedbackMessage && (
        <div
          className={`p-4 rounded-2xl mb-6 text-xs flex items-center gap-2.5 font-medium border ${
            feedbackMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedbackMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {confirmCancelId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="font-bold text-base text-slate-900">Cancel Order #{confirmCancelId}?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to cancel this order? All reserved warehouse stock will be immediately returned to active inventory.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setConfirmCancelId(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
              >
                No, Keep Order
              </button>
              <button
                onClick={() => handleConfirmCancel(confirmCancelId)}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shadow-md shadow-rose-600/20 transition-colors"
              >
                Yes, Cancel & Restore Stock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Orders List */}
      {userOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900">No orders found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              You haven't placed any orders yet. Explore our electronics, lifestyle, and computing catalog!
            </p>
          </div>
          <button
            onClick={onBackToShopping}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {userOrders.map(order => {
            const isExpanded = expandedOrderId === order.id;
            const canCancel = order.status === 'Pending' || order.status === 'Confirmed';

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 shadow-xs overflow-hidden transition-all"
              >
                {/* Order Summary Row */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-slate-900">
                          #{order.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getOrderStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Placed: {order.createdAt}</span>
                        <span>•</span>
                        <span>{order.items.length} items</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <div className="text-xs text-slate-400 font-medium">Grand Total</div>
                      <div className="text-base font-black text-slate-900">
                        {formatBDT(order.total)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleExpand(order.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 transition-colors"
                      >
                        <span>{isExpanded ? 'Hide Items' : 'View Details'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Cancel order button if pending or confirmed */}
                      {canCancel ? (
                        <button
                          onClick={() => handleCancelClick(order.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-colors"
                          title="Cancel order and restore inventory"
                        >
                          Cancel
                        </button>
                      ) : order.status === 'Cancelled' ? (
                        <span className="text-[11px] text-rose-500 font-semibold italic">
                          Cancelled
                        </span>
                      ) : (
                        <span
                          className="text-[11px] text-slate-400 font-medium cursor-help"
                          title="In transit or completed - cannot be self-cancelled."
                        >
                          In Progress
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Details View */}
                {isExpanded && (
                  <div className="p-4 sm:p-6 border-t border-slate-200 space-y-6 animate-in fade-in duration-150">
                    
                    {/* Items Grid */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                        Ordered Items
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {order.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl border border-slate-200 flex items-center gap-3 bg-white"
                          >
                            <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-50 shrink-0 border border-slate-100">
                              <ImageWithFallback
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="font-semibold text-xs text-slate-900 truncate">
                                {item.name}
                              </h5>
                              <p className="text-[11px] text-slate-400">
                                Qty: {item.quantity} × {formatBDT(item.price)}
                              </p>
                              <p className="text-xs font-bold text-slate-800 mt-0.5">
                                {formatBDT(item.price * item.quantity)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Delivery & Payment Information */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          {order.deliveryMethod === 'Home Delivery' ? (
                            <Truck className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <Building2 className="w-4 h-4 text-emerald-600" />
                          )}
                          <span>Delivery Method: {order.deliveryMethod}</span>
                        </div>
                        <p className="text-slate-600">
                          <strong className="text-slate-700">Destination:</strong>{' '}
                          {order.deliveryAddress}
                        </p>
                        {order.showroomLocation && (
                          <p className="text-slate-600">
                            <strong className="text-slate-700">Pickup Counter:</strong>{' '}
                            {order.showroomLocation}
                          </p>
                        )}
                        <p className="text-slate-500">
                          Recipient: {order.customerName} ({order.customerPhone})
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          <CreditCard className="w-4 h-4 text-indigo-600" />
                          <span>Payment Method: {order.paymentMethod}</span>
                        </div>
                        {order.bkashTxnId && (
                          <p className="text-slate-600">
                            <strong className="text-slate-700">bKash TxnID:</strong>{' '}
                            <span className="font-mono font-bold text-pink-700">{order.bkashTxnId}</span>{' '}
                            ({order.bkashPhone})
                          </p>
                        )}
                        <div className="pt-1 border-t border-slate-200 space-y-0.5">
                          <div className="flex justify-between text-slate-500">
                            <span>Subtotal:</span>
                            <span>{formatBDT(order.subtotal)}</span>
                          </div>
                          <div className="flex justify-between text-slate-500">
                            <span>Delivery Fee:</span>
                            <span>{order.deliveryFee === 0 ? 'FREE' : formatBDT(order.deliveryFee)}</span>
                          </div>
                          <div className="flex justify-between font-black text-slate-900 pt-0.5">
                            <span>Grand Total:</span>
                            <span className="text-indigo-600">{formatBDT(order.total)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Cancellation Policy Message */}
                    {!canCancel && order.status !== 'Cancelled' && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                        <Clock className="w-4 h-4 shrink-0 text-amber-600" />
                        <span>
                          This order has advanced to <strong>{order.status}</strong>. Self-cancellation is restricted once dispatch logistics begin.
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
