import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Minus,
  RefreshCw,
  History,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  X,
  ShoppingCart,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBDT, getStockStatus, getStockStatusBadgeClass } from '../../utils/helpers';
import { Product, StockTransactionType } from '../../types';

export const StockManagement: React.FC = () => {
  const {
    products,
    stockTransactions,
    addStock,
    issueStock,
    reorderStock,
    suppliers,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'alerts'>('overview');
  const [search, setSearch] = useState('');

  // Modals
  const [isAddStockOpen, setIsAddStockOpen] = useState(false);
  const [isIssueStockOpen, setIsIssueStockOpen] = useState(false);
  const [isReorderOpen, setIsReorderOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form states
  const [stockQuantity, setStockQuantity] = useState(10);
  const [stockNotes, setStockNotes] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || 'SUP-01');
  const [modalFeedback, setModalFeedback] = useState<{ text: string; error?: boolean } | null>(null);

  // History type filter
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>('');

  const openAddStock = (p?: Product) => {
    setSelectedProduct(p || products[0] || null);
    setStockQuantity(10);
    setStockNotes('Batch warehouse restocking');
    setModalFeedback(null);
    setIsAddStockOpen(true);
  };

  const openIssueStock = (p?: Product) => {
    setSelectedProduct(p || products[0] || null);
    setStockQuantity(1);
    setStockNotes('Internal showroom display issue');
    setModalFeedback(null);
    setIsIssueStockOpen(true);
  };

  const openReorder = (p?: Product) => {
    setSelectedProduct(p || products[0] || null);
    setStockQuantity(15);
    setStockNotes('Stock replenishment purchase request');
    setSelectedSupplierId(suppliers[0]?.id || 'SUP-01');
    setModalFeedback(null);
    setIsReorderOpen(true);
  };

  const handleAddStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || stockQuantity <= 0) return;
    addStock(selectedProduct.id, Number(stockQuantity), stockNotes);
    setIsAddStockOpen(false);
  };

  const handleIssueStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || stockQuantity <= 0) return;
    const result = issueStock(selectedProduct.id, Number(stockQuantity), stockNotes);
    if (result.success) {
      setIsIssueStockOpen(false);
    } else {
      setModalFeedback({ text: result.message, error: true });
    }
  };

  const handleReorderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || stockQuantity <= 0) return;
    reorderStock(selectedProduct.id, Number(stockQuantity), selectedSupplierId, stockNotes);
    setIsReorderOpen(false);
  };

  // Filtered products for overview tab
  const filteredProducts = products.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  // Filtered transactions for history tab
  const filteredTransactions = stockTransactions.filter(tx => {
    const matchesType = historyTypeFilter ? tx.type === historyTypeFilter : true;
    const matchesSearch =
      tx.productName.toLowerCase().includes(search.toLowerCase()) ||
      tx.reference.toLowerCase().includes(search.toLowerCase()) ||
      tx.productId.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Low & out of stock products
  const alertProducts = products.filter(p => p.stock <= p.minimumStock);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Stock & Inventory Operations</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track stock balances, perform intakes, issue lots, reorder low stock & audit movement history
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openAddStock()}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stock</span>
          </button>
          <button
            onClick={() => openIssueStock()}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Minus className="w-4 h-4" />
            <span>Issue Stock</span>
          </button>
          <button
            onClick={() => openReorder()}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reorder Stock</span>
          </button>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'overview'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Live Stock Overview ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'history'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Movement History Audit ({stockTransactions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('alerts')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'alerts'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Low & Out of Stock Alerts ({alertProducts.length})</span>
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={
              activeTab === 'history'
                ? 'Search transactions by product, reference, or SKU...'
                : 'Search products by name, SKU, or category...'
            }
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
          />
        </div>

        {activeTab === 'history' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold">Filter Type:</span>
            <select
              value={historyTypeFilter}
              onChange={e => setHistoryTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 bg-white font-medium text-slate-700"
            >
              <option value="">All Movement Types</option>
              <option value="ADD">ADD (Restock)</option>
              <option value="ISSUE">ISSUE (Depleted)</option>
              <option value="CUSTOMER_PURCHASE">CUSTOMER_PURCHASE</option>
              <option value="ORDER_CANCELLED">ORDER_CANCELLED (Restored)</option>
              <option value="PURCHASE_ORDER_RECEIVED">PURCHASE_ORDER_RECEIVED</option>
              <option value="INVOICE_SALE">INVOICE_SALE (POS)</option>
              <option value="REORDER">REORDER</option>
            </select>
          </div>
        )}
      </div>

      {/* TAB 1: LIVE STOCK OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Current Stock</th>
                  <th className="py-3 px-4">Min. Required</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Quick Stock Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map(p => {
                  const status = getStockStatus(p);

                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">{p.id}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{p.name}</td>
                      <td className="py-3 px-4 text-slate-500">{p.category}</td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-black text-slate-900">{p.stock}</span>{' '}
                        <span className="text-slate-400">{p.unit}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{p.minimumStock} {p.unit}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStockStatusBadgeClass(
                            status
                          )}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        <button
                          onClick={() => openAddStock(p)}
                          className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] border border-emerald-200"
                          title="Add Stock"
                        >
                          + Add
                        </button>
                        <button
                          onClick={() => openIssueStock(p)}
                          disabled={p.stock <= 0}
                          className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-[11px] border border-amber-200 disabled:opacity-40"
                          title="Issue Stock"
                        >
                          - Issue
                        </button>
                        <button
                          onClick={() => openReorder(p)}
                          className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] border border-indigo-200"
                          title="Reorder from Supplier"
                        >
                          Reorder
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MOVEMENT HISTORY AUDIT */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Tx ID</th>
                  <th className="py-3 px-4">Date / Time</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Movement Type</th>
                  <th className="py-3 px-4">Qty Change</th>
                  <th className="py-3 px-4">Prev → New</th>
                  <th className="py-3 px-4">Reference / Notes</th>
                  <th className="py-3 px-4">Logged By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredTransactions.map(tx => {
                  const isPositive =
                    tx.type === 'ADD' ||
                    tx.type === 'PURCHASE_ORDER_RECEIVED' ||
                    tx.type === 'ORDER_CANCELLED';

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">{tx.id}</td>
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{tx.date}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 max-w-[200px] truncate">
                        {tx.productName}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isPositive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : tx.type === 'REORDER'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-black ${
                            isPositive
                              ? 'text-emerald-600'
                              : tx.type === 'REORDER'
                              ? 'text-slate-600'
                              : 'text-rose-600'
                          }`}
                        >
                          {isPositive ? `+${tx.quantity}` : tx.type === 'REORDER' ? `${tx.quantity}` : `-${tx.quantity}`}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {tx.previousStock} → <strong className="text-slate-900">{tx.newStock}</strong>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-[220px]">
                        <span className="font-semibold text-slate-800 font-mono text-[11px] block">
                          {tx.reference}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate block">{tx.notes}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{tx.performedBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: LOW & OUT OF STOCK ALERTS */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alertProducts.map(p => {
              const status = getStockStatus(p);

              return (
                <div
                  key={p.id}
                  className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-slate-500">{p.id}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStockStatusBadgeClass(
                          status
                        )}`}
                      >
                        {status}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900">{p.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{p.category} • {p.brand}</p>

                    <div className="flex items-center gap-4 mt-3 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Current Balance</span>
                        <span className="font-black text-rose-600 text-sm">{p.stock} {p.unit}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Min. Safety Threshold</span>
                        <span className="font-bold text-slate-700 text-sm">{p.minimumStock} {p.unit}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Unit Retail Price</span>
                        <span className="font-bold text-slate-900 text-sm">{formatBDT(p.price)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => openReorder(p)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
                  >
                    + Place Reorder
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal: Add Stock */}
      {isAddStockOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-base text-slate-900">Add Stock: {selectedProduct.name}</h3>
              <button onClick={() => setIsAddStockOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Product
                </label>
                <select
                  value={selectedProduct.id}
                  onChange={e => {
                    const found = products.find(p => p.id === e.target.value);
                    if (found) setSelectedProduct(found);
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {p.stock} {p.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quantity to Add ({selectedProduct.unit}) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={stockQuantity}
                  onChange={e => setStockQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  New stock will be: {selectedProduct.stock + Number(stockQuantity)} {selectedProduct.unit}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Intake Notes / Batch Reference
                </label>
                <input
                  type="text"
                  value={stockNotes}
                  onChange={e => setStockNotes(e.target.value)}
                  placeholder="e.g. Received from Supplier delivery note #104"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddStockOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
                >
                  Confirm Add Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Issue Stock */}
      {isIssueStockOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-base text-slate-900">Issue Stock: {selectedProduct.name}</h3>
              <button onClick={() => setIsIssueStockOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalFeedback && (
              <div className="p-3 mb-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {modalFeedback.text}
              </div>
            )}

            <form onSubmit={handleIssueStockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Available Warehouse Stock
                </label>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-xs text-slate-800">
                  {selectedProduct.stock} {selectedProduct.unit} available
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quantity to Issue *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={selectedProduct.stock}
                  value={stockQuantity}
                  onChange={e => setStockQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Issue Purpose / Destination
                </label>
                <input
                  type="text"
                  value={stockNotes}
                  onChange={e => setStockNotes(e.target.value)}
                  placeholder="e.g. Transferred to Uttara showroom floor display"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsIssueStockOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={selectedProduct.stock < stockQuantity}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white font-bold text-xs shadow-md"
                >
                  Confirm Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Reorder Stock */}
      {isReorderOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-base text-slate-900">Reorder Stock: {selectedProduct.name}</h3>
              <button onClick={() => setIsReorderOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReorderSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Supplier *
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={e => setSelectedSupplierId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.company})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reorder Quantity *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={stockQuantity}
                  onChange={e => setStockQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reorder Remarks
                </label>
                <input
                  type="text"
                  value={stockNotes}
                  onChange={e => setStockNotes(e.target.value)}
                  placeholder="e.g. Critical replenishment before promotion"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsReorderOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md"
                >
                  Generate Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
