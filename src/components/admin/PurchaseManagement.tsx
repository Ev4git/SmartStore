import React, { useState } from 'react';
import {
  Truck,
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Eye,
  X,
  Printer,
  Package,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PurchaseOrder, PurchaseOrderStatus } from '../../types';
import { formatBDT } from '../../utils/helpers';

export const PurchaseManagement: React.FC = () => {
  const { purchaseOrders, suppliers, products, addPurchaseOrder, updatePurchaseOrderStatus } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);

  // Form state
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || 'SUP-01');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || 'PRD-1001');
  const [quantity, setQuantity] = useState(10);
  const [unitCost, setUnitCost] = useState(1000);
  const [poNotes, setPoNotes] = useState('');

  const openCreateModal = () => {
    setSupplierId(suppliers[0]?.id || 'SUP-01');
    const p = products[0];
    setSelectedProductId(p?.id || 'PRD-1001');
    setQuantity(10);
    setUnitCost(p ? Math.round(p.price * 0.8) : 1000);
    setPoNotes('Regular supplier stock replenishment batch');
    setIsCreateModalOpen(true);
  };

  const handleProductSelectChange = (pId: string) => {
    setSelectedProductId(pId);
    const prod = products.find(p => p.id === pId);
    if (prod) {
      setUnitCost(Math.round(prod.price * 0.8));
    }
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = suppliers.find(s => s.id === supplierId);
    const product = products.find(p => p.id === selectedProductId);
    if (!supplier || !product || quantity <= 0) return;

    const total = quantity * unitCost;

    addPurchaseOrder({
      supplierId: supplier.id,
      supplierName: supplier.name,
      date: new Date().toISOString().split('T')[0],
      expectedDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      items: [
        {
          productId: product.id,
          productName: product.name,
          quantity: Number(quantity),
          unitCost: Number(unitCost),
          total,
        },
      ],
      totalAmount: total,
      status: 'Pending',
      notes: poNotes,
    });

    setIsCreateModalOpen(false);
  };

  const handleStatusChange = (poId: string, status: PurchaseOrderStatus) => {
    updatePurchaseOrderStatus(poId, status);
  };

  const filteredPOs = purchaseOrders.filter(po => {
    const matchesSearch =
      po.id.toLowerCase().includes(search.toLowerCase()) ||
      po.supplierName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? po.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Purchase Orders & Inbound Supply</h1>
          <p className="text-xs text-slate-500 mt-1">
            Procure stock from authorized distributors. Marking PO as 'Received' automatically replenishes inventory!
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-indigo-600/20 transition-all w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>New Purchase Order</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by PO ID or Supplier name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white font-medium text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Received">Received</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* PO Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">PO Ref</th>
                <th className="py-3 px-4">Supplier Partner</th>
                <th className="py-3 px-4">Order Date</th>
                <th className="py-3 px-4">Expected</th>
                <th className="py-3 px-4">Items / Qty</th>
                <th className="py-3 px-4">Total Procurement</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredPOs.map(po => {
                const totalUnits = po.items.reduce((sum, i) => sum + i.quantity, 0);

                return (
                  <tr key={po.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{po.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{po.supplierName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{po.supplierId}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{po.date}</td>
                    <td className="py-3 px-4 text-slate-600">{po.expectedDate}</td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-800">{po.items.length} product(s)</span>
                      <span className="text-slate-400 block text-[10px]">({totalUnits} units total)</span>
                    </td>
                    <td className="py-3 px-4 font-black text-slate-900">{formatBDT(po.totalAmount)}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          po.status === 'Received'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : po.status === 'Approved'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : po.status === 'Cancelled'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {po.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedPO(po)}
                        className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                        title="View PO Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Status management buttons */}
                      {po.status === 'Pending' && (
                        <button
                          onClick={() => handleStatusChange(po.id, 'Approved')}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-[11px] border border-blue-200"
                        >
                          Approve
                        </button>
                      )}

                      {(po.status === 'Pending' || po.status === 'Approved') && (
                        <button
                          onClick={() => handleStatusChange(po.id, 'Received')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs"
                          title="Increases warehouse stock directly"
                        >
                          ✓ Mark Received
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* PO Details Modal */}
      {selectedPO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">Purchase Order Slip: {selectedPO.id}</h3>
                <p className="text-xs text-slate-400">Supplier: {selectedPO.supplierName}</p>
              </div>
              <button onClick={() => setSelectedPO(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2">
                <div>Order Date: <strong>{selectedPO.date}</strong></div>
                <div>Expected Arrival: <strong>{selectedPO.expectedDate}</strong></div>
                <div>Status: <strong className="text-indigo-600">{selectedPO.status}</strong></div>
                <div>Total Cost: <strong className="text-emerald-700">{formatBDT(selectedPO.totalAmount)}</strong></div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">Itemized Products</h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {selectedPO.items.map((item, idx) => (
                    <div key={idx} className="p-3 flex justify-between items-center bg-white">
                      <div>
                        <div className="font-bold text-slate-900">{item.productName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">SKU: {item.productId}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-800">
                          {item.quantity} × {formatBDT(item.unitCost)}
                        </div>
                        <div className="font-black text-indigo-600">{formatBDT(item.total)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPO.notes && (
                <div className="text-slate-500 italic text-[11px]">
                  Remarks: {selectedPO.notes}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Print PO
                </button>
                <button
                  onClick={() => setSelectedPO(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create PO Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-base text-slate-900">Create Inbound Purchase Order</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePO} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Supplier *
                </label>
                <select
                  value={supplierId}
                  onChange={e => setSupplierId(e.target.value)}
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
                  Product to Procure *
                </label>
                <select
                  value={selectedProductId}
                  onChange={e => handleProductSelectChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (In stock: {p.stock})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Units to Order *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={quantity}
                    onChange={e => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Unit Cost in BDT (৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={unitCost}
                    onChange={e => setUnitCost(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between font-bold">
                <span>Estimated Total PO Cost:</span>
                <span className="text-emerald-700">{formatBDT(quantity * unitCost)}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Purchase Remarks
                </label>
                <input
                  type="text"
                  value={poNotes}
                  onChange={e => setPoNotes(e.target.value)}
                  placeholder="e.g. Official distributor purchase for Q4"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md"
                >
                  Create Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
