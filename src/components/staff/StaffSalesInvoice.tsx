import React, { useState } from 'react';
import {
  Receipt,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  AlertCircle,
  Search,
  ShoppingCart,
  DollarSign,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBDT } from '../../utils/helpers';
import { SalesInvoiceItem, SalesInvoice } from '../../types';

export const StaffSalesInvoice: React.FC = () => {
  const { products, customers, createSalesInvoice, currentUser, salesInvoices } = useApp();

  const [customerName, setCustomerName] = useState('Walk-in Retail Buyer');
  const [customerPhone, setCustomerPhone] = useState('+880 1700-000000');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [invoiceNotes, setInvoiceNotes] = useState('');

  // Selected item line builder
  const [lineItems, setLineItems] = useState<SalesInvoiceItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || 'PRD-1001');
  const [selectedQty, setSelectedQty] = useState(1);

  // Completed invoice modal
  const [completedInvoice, setCompletedInvoice] = useState<SalesInvoice | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const currentSelectedProduct = products.find(p => p.id === selectedProductId);

  const handleAddLineItem = () => {
    if (!currentSelectedProduct) return;
    setErrorMessage('');

    if (selectedQty <= 0) {
      setErrorMessage('Quantity must be at least 1.');
      return;
    }

    if (currentSelectedProduct.stock < selectedQty) {
      setErrorMessage(
        `Insufficient stock! Only ${currentSelectedProduct.stock} ${currentSelectedProduct.unit} available.`
      );
      return;
    }

    // Check if item already in invoice
    const existingIndex = lineItems.findIndex(i => i.productId === selectedProductId);
    if (existingIndex > -1) {
      const updatedTotalQty = lineItems[existingIndex].quantity + selectedQty;
      if (updatedTotalQty > currentSelectedProduct.stock) {
        setErrorMessage(
          `Cannot exceed warehouse stock (${currentSelectedProduct.stock} available). Already selected ${lineItems[existingIndex].quantity}.`
        );
        return;
      }
      const updated = [...lineItems];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updatedTotalQty,
        total: updatedTotalQty * currentSelectedProduct.price,
      };
      setLineItems(updated);
    } else {
      setLineItems(prev => [
        ...prev,
        {
          productId: currentSelectedProduct.id,
          productName: currentSelectedProduct.name,
          price: currentSelectedProduct.price,
          quantity: selectedQty,
          total: selectedQty * currentSelectedProduct.price,
        },
      ]);
    }

    setSelectedQty(1);
  };

  const handleRemoveLine = (idx: number) => {
    setLineItems(prev => prev.filter((_, i) => i !== idx));
  };

  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
  const grandTotal = Math.max(0, subtotal - discountAmount);

  const handleCompleteSale = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (lineItems.length === 0) {
      setErrorMessage('Please add at least one product item to the invoice.');
      return;
    }

    const result = createSalesInvoice({
      customerName,
      customerPhone,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      items: lineItems,
      subtotal,
      discount: discountAmount,
      total: grandTotal,
      paymentMethod,
      staffName: currentUser?.name || 'Inventory Staff Member',
      notes: invoiceNotes,
    });

    if (result.success && result.invoiceId) {
      const created: SalesInvoice = {
        id: result.invoiceId,
        customerName,
        customerPhone,
        date: new Date().toISOString().replace('T', ' ').slice(0, 16),
        items: lineItems,
        subtotal,
        discount: discountAmount,
        total: grandTotal,
        paymentMethod,
        staffName: currentUser?.name || 'Inventory Staff Member',
        notes: invoiceNotes,
      };
      setCompletedInvoice(created);
      // Reset form
      setLineItems([]);
      setDiscountAmount(0);
      setInvoiceNotes('');
    } else {
      setErrorMessage(result.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Point of Sale (POS) Counter Invoicing</h1>
          <p className="text-xs text-slate-500 mt-1">
            Generate showroom sales invoices. Stock is automatically deducted from active inventory records.
          </p>
        </div>

        <div className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
          Recent POS Invoices: {salesInvoices.length}
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Invoice Line Builder (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-indigo-600" />
            <span>Add Products to Current Sale</span>
          </h3>

          {/* Product selector & quantity */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Warehouse Product
              </label>
              <select
                value={selectedProductId}
                onChange={e => setSelectedProductId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                    {p.name} — {formatBDT(p.price)} (Stock: {p.stock} {p.unit}) {p.stock <= 0 ? '[OUT OF STOCK]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {currentSelectedProduct && (
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Unit Retail Price: <strong className="text-slate-900">{formatBDT(currentSelectedProduct.price)}</strong></span>
                <span>Available Stock: <strong className={currentSelectedProduct.stock <= 2 ? 'text-rose-600' : 'text-emerald-700'}>{currentSelectedProduct.stock} {currentSelectedProduct.unit}</strong></span>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <div className="w-32">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Sale Qty</label>
                <input
                  type="number"
                  min={1}
                  max={currentSelectedProduct?.stock || 1}
                  value={selectedQty}
                  onChange={e => setSelectedQty(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white"
                />
              </div>

              <div className="flex-1 pt-5">
                <button
                  type="button"
                  onClick={handleAddLineItem}
                  disabled={!currentSelectedProduct || currentSelectedProduct.stock <= 0}
                  className="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs shadow-sm transition-all"
                >
                  + Add Line Item
                </button>
              </div>
            </div>
          </div>

          {/* Current line items table */}
          <div>
            <h4 className="font-bold text-xs text-slate-700 mb-2">Invoice Line Items ({lineItems.length})</h4>
            {lineItems.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                No items added to invoice yet. Select a product above.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                {lineItems.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between bg-white hover:bg-slate-50">
                    <div>
                      <div className="font-bold text-slate-900">{item.productName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {item.quantity} × {formatBDT(item.price)}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-black text-slate-900 text-sm">
                        {formatBDT(item.total)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(idx)}
                        className="p-1 rounded-lg text-rose-500 hover:bg-rose-50"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Customer & Checkout completion (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <form onSubmit={handleCompleteSale} className="space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              <span>Customer & Payment Information</span>
            </h3>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Customer Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="Cash">Cash at Counter</option>
                  <option value="bKash / POS Card">bKash Mobile POS</option>
                  <option value="Debit/Credit Card">POS Visa/Mastercard</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Discount Amount (৳)</label>
              <input
                type="number"
                min={0}
                value={discountAmount}
                onChange={e => setDiscountAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Internal Note</label>
              <input
                type="text"
                value={invoiceNotes}
                onChange={e => setInvoiceNotes(e.target.value)}
                placeholder="Walk-in showroom retail customer"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
              />
            </div>

            {/* Calculations Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({lineItems.length} items):</span>
                <span>{formatBDT(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Special Discount:</span>
                <span className="text-rose-600 font-semibold">-{formatBDT(discountAmount)}</span>
              </div>
              <div className="flex justify-between font-black text-sm text-slate-900 pt-1.5 border-t border-slate-200">
                <span>Net Total BDT:</span>
                <span className="text-emerald-700 text-base">{formatBDT(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={lineItems.length === 0}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Sale & Deduct Inventory</span>
            </button>
          </form>

          <p className="text-[10px] text-slate-400 text-center mt-2">
            Logged-in Cashier: {currentUser?.name || 'Staff Operator'}
          </p>
        </div>
      </div>

      {/* Completed Invoice Print Modal */}
      {completedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-600 uppercase">POS Sale Finalized</span>
                <h3 className="font-black text-lg text-slate-900">Receipt #{completedInvoice.id}</h3>
              </div>
              <button onClick={() => setCompletedInvoice(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2">
                <div>Date: <strong>{completedInvoice.date}</strong></div>
                <div>Payment: <strong>{completedInvoice.paymentMethod}</strong></div>
                <div>Customer: <strong>{completedInvoice.customerName}</strong></div>
                <div>Cashier: <strong>{completedInvoice.staffName}</strong></div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">Purchased Products</h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {completedInvoice.items.map((item, idx) => (
                    <div key={idx} className="p-2.5 flex justify-between bg-white">
                      <div>
                        <div className="font-semibold text-slate-900">{item.productName}</div>
                        <div className="text-[10px] text-slate-400">{item.quantity} × {formatBDT(item.price)}</div>
                      </div>
                      <span className="font-bold text-slate-900">{formatBDT(item.total)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatBDT(completedInvoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>Discount:</span>
                  <span>-{formatBDT(completedInvoice.discount)}</span>
                </div>
                <div className="flex justify-between font-black text-sm text-slate-900 pt-1 border-t border-slate-200">
                  <span>Total Paid:</span>
                  <span className="text-emerald-700">{formatBDT(completedInvoice.total)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Thermal Slip
                </button>
                <button
                  onClick={() => setCompletedInvoice(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                >
                  Start New Sale
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
