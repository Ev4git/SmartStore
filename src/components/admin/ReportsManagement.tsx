import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Package,
  Layers,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBDT, exportToCSV, getStockStatus } from '../../utils/helpers';

type ReportType =
  | 'sales'
  | 'purchases'
  | 'inventory'
  | 'profit_loss'
  | 'low_stock'
  | 'stock_movement'
  | 'customer_orders';

export const ReportsManagement: React.FC = () => {
  const { products, orders, stockTransactions, purchaseOrders, salesInvoices } = useApp();
  const [selectedReport, setSelectedReport] = useState<ReportType>('sales');

  // Aggregations
  const totalSalesRevenue =
    orders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + o.total, 0) +
    salesInvoices.reduce((sum, i) => sum + i.total, 0);

  const totalProcurementCost = purchaseOrders
    .filter(p => p.status === 'Received')
    .reduce((sum, p) => sum + p.totalAmount, 0);

  const estimatedCOGS = Math.round(totalSalesRevenue * 0.75);
  const grossProfit = totalSalesRevenue - estimatedCOGS;
  const totalInventoryValuation = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  // Export to CSV handlers
  const handleExportCSV = () => {
    switch (selectedReport) {
      case 'sales': {
        const rows = [
          ...orders.map(o => ({
            Source: 'Online Storefront',
            ID: o.id,
            Date: o.createdAt,
            Customer: o.customerName,
            Total_BDT: o.total,
            Payment: o.paymentMethod,
            Status: o.status,
          })),
          ...salesInvoices.map(i => ({
            Source: 'POS Retail Counter',
            ID: i.id,
            Date: i.date,
            Customer: i.customerName,
            Total_BDT: i.total,
            Payment: i.paymentMethod,
            Status: 'Completed',
          })),
        ];
        exportToCSV('Smart_Inventory_Sales_Report', rows);
        break;
      }
      case 'purchases': {
        const rows = purchaseOrders.map(p => ({
          PO_ID: p.id,
          Supplier: p.supplierName,
          Date: p.date,
          ExpectedDate: p.expectedDate,
          TotalCost_BDT: p.totalAmount,
          Status: p.status,
        }));
        exportToCSV('Smart_Inventory_Purchase_Report', rows);
        break;
      }
      case 'inventory': {
        const rows = products.map(p => ({
          SKU: p.id,
          Name: p.name,
          Category: p.category,
          Brand: p.brand,
          Stock: p.stock,
          MinStock: p.minimumStock,
          Unit: p.unit,
          Price_BDT: p.price,
          TotalValuation_BDT: p.price * p.stock,
          Status: getStockStatus(p),
        }));
        exportToCSV('Smart_Inventory_Valuation_Report', rows);
        break;
      }
      case 'low_stock': {
        const rows = products
          .filter(p => p.stock <= p.minimumStock)
          .map(p => ({
            SKU: p.id,
            Name: p.name,
            Category: p.category,
            CurrentStock: p.stock,
            SafetyMin: p.minimumStock,
            Unit: p.unit,
            Status: getStockStatus(p),
          }));
        exportToCSV('Smart_Inventory_Low_Stock_Report', rows);
        break;
      }
      case 'stock_movement': {
        const rows = stockTransactions.map(tx => ({
          Tx_ID: tx.id,
          Date: tx.date,
          Product: tx.productName,
          Type: tx.type,
          Quantity: tx.quantity,
          Previous: tx.previousStock,
          NewStock: tx.newStock,
          Reference: tx.reference,
          User: tx.performedBy,
        }));
        exportToCSV('Smart_Inventory_Movement_History', rows);
        break;
      }
      case 'customer_orders': {
        const rows = orders.map(o => ({
          Order_ID: o.id,
          Date: o.createdAt,
          Customer: o.customerName,
          Phone: o.customerPhone,
          Address: o.deliveryAddress,
          Method: o.deliveryMethod,
          Payment: o.paymentMethod,
          Total_BDT: o.total,
          Status: o.status,
        }));
        exportToCSV('Smart_Inventory_Customer_Orders', rows);
        break;
      }
      case 'profit_loss': {
        const rows = [
          { Metric: 'Total Gross Sales Revenue', Amount_BDT: totalSalesRevenue },
          { Metric: 'Estimated Cost of Goods Sold (COGS)', Amount_BDT: estimatedCOGS },
          { Metric: 'Gross Operating Profit', Amount_BDT: grossProfit },
          { Metric: 'Total Warehouse Assets on Hand', Amount_BDT: totalInventoryValuation },
        ];
        exportToCSV('Smart_Inventory_Profit_Loss', rows);
        break;
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Enterprise Audit & Reports</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time financial analytics, inventory velocity, supplier procurement, and profit/loss balance
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Report Selection Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
        {[
          { id: 'sales' as ReportType, label: 'Sales Report' },
          { id: 'purchases' as ReportType, label: 'Purchase Report' },
          { id: 'inventory' as ReportType, label: 'Inventory Valuation' },
          { id: 'profit_loss' as ReportType, label: 'Profit & Loss Statement' },
          { id: 'low_stock' as ReportType, label: 'Low Stock Report' },
          { id: 'stock_movement' as ReportType, label: 'Stock Movement Audit' },
          { id: 'customer_orders' as ReportType, label: 'Customer Order History' },
        ].map(r => (
          <button
            key={r.id}
            onClick={() => setSelectedReport(r.id)}
            className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedReport === r.id
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Report View Panel */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
        {/* REPORT 1: SALES REPORT */}
        {selectedReport === 'sales' && (
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">Consolidated Sales Report</h3>
                <p className="text-xs text-slate-400">Online Customer Purchases & POS Counter Invoices</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Sales Invoiced</span>
                <span className="text-lg font-black text-emerald-700">{formatBDT(totalSalesRevenue)}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Channel</th>
                    <th className="py-2.5 px-3">Invoice / Order ID</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Payment</th>
                    <th className="py-2.5 px-3 text-right">Revenue (BDT)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {orders.map(o => (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 text-indigo-600 font-bold">Storefront</td>
                      <td className="py-2.5 px-3 font-mono">{o.id}</td>
                      <td className="py-2.5 px-3 text-slate-500">{o.createdAt}</td>
                      <td className="py-2.5 px-3">{o.customerName}</td>
                      <td className="py-2.5 px-3">{o.paymentMethod}</td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900">{formatBDT(o.total)}</td>
                    </tr>
                  ))}
                  {salesInvoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 text-emerald-600 font-bold">POS Counter</td>
                      <td className="py-2.5 px-3 font-mono">{inv.id}</td>
                      <td className="py-2.5 px-3 text-slate-500">{inv.date}</td>
                      <td className="py-2.5 px-3">{inv.customerName}</td>
                      <td className="py-2.5 px-3">{inv.paymentMethod}</td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900">{formatBDT(inv.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 2: PURCHASES REPORT */}
        {selectedReport === 'purchases' && (
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">Procurement & Purchase Orders Report</h3>
                <p className="text-xs text-slate-400">Total authorized supplier purchases</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Received Total</span>
                <span className="text-lg font-black text-slate-900">{formatBDT(totalProcurementCost)}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">PO Reference</th>
                    <th className="py-2.5 px-3">Supplier Name</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Expected Arrival</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Amount (BDT)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {purchaseOrders.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold">{p.id}</td>
                      <td className="py-2.5 px-3">{p.supplierName}</td>
                      <td className="py-2.5 px-3 text-slate-500">{p.date}</td>
                      <td className="py-2.5 px-3 text-slate-500">{p.expectedDate}</td>
                      <td className="py-2.5 px-3 font-bold">{p.status}</td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900">{formatBDT(p.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 3: INVENTORY REPORT */}
        {selectedReport === 'inventory' && (
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">Total Inventory Asset Valuation</h3>
                <p className="text-xs text-slate-400">32+ items physically tracked in warehouse</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Asset Value</span>
                <span className="text-lg font-black text-indigo-700">{formatBDT(totalInventoryValuation)}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">SKU</th>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">In-Stock Units</th>
                    <th className="py-2.5 px-3">Unit Price (BDT)</th>
                    <th className="py-2.5 px-3 text-right">Holding Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{p.id}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{p.name}</td>
                      <td className="py-2.5 px-3 text-slate-500">{p.category}</td>
                      <td className="py-2.5 px-3">{p.stock} {p.unit}</td>
                      <td className="py-2.5 px-3">{formatBDT(p.price)}</td>
                      <td className="py-2.5 px-3 text-right font-black text-indigo-700">
                        {formatBDT(p.price * p.stock)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 4: PROFIT & LOSS */}
        {selectedReport === 'profit_loss' && (
          <div className="max-w-xl mx-auto space-y-4">
            <div className="text-center pb-4 border-b border-slate-200">
              <h3 className="font-black text-xl text-slate-900">Profit & Loss Summary Statement</h3>
              <p className="text-xs text-slate-400 mt-1">Computed from real LocalStorage order transactions & COGS</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <div className="flex justify-between items-center py-1">
                <span className="font-semibold text-slate-700">Gross Sales Revenue:</span>
                <span className="font-black text-slate-900 text-sm">{formatBDT(totalSalesRevenue)}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-200 text-slate-500">
                <span>Estimated Cost of Goods Sold (COGS ~75%):</span>
                <span>-{formatBDT(estimatedCOGS)}</span>
              </div>
              <div className="flex justify-between items-center py-2 text-sm">
                <span className="font-black text-slate-900">Estimated Gross Operating Profit:</span>
                <span className="font-black text-emerald-700 text-base">{formatBDT(grossProfit)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-slate-500">
                <span>Active Warehouse Capital Holding:</span>
                <span className="font-bold text-indigo-600">{formatBDT(totalInventoryValuation)}</span>
              </div>
            </div>
          </div>
        )}

        {/* REPORT 5: LOW STOCK */}
        {selectedReport === 'low_stock' && (
          <div>
            <div className="pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-base text-slate-900">Critical Low Stock & Out of Stock Exception Report</h3>
              <p className="text-xs text-slate-400">Items below configured replenishment threshold</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">SKU</th>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Remaining Balance</th>
                    <th className="py-2.5 px-3">Safety Min</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {products
                    .filter(p => p.stock <= p.minimumStock)
                    .map(p => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{p.id}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{p.name}</td>
                        <td className="py-2.5 px-3 text-slate-500">{p.category}</td>
                        <td className="py-2.5 px-3 font-black text-rose-600">{p.stock} {p.unit}</td>
                        <td className="py-2.5 px-3 text-slate-600">{p.minimumStock} {p.unit}</td>
                        <td className="py-2.5 px-3 font-bold text-rose-700">{getStockStatus(p)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 6: STOCK MOVEMENT */}
        {selectedReport === 'stock_movement' && (
          <div>
            <div className="pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-base text-slate-900">Continuous Stock Movement Audit Log</h3>
              <p className="text-xs text-slate-400">Complete immutable record of all warehouse receipts, issues and sales</p>
            </div>

            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">Tx ID</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Product</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Change</th>
                    <th className="py-2.5 px-3">Ref</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {stockTransactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{tx.id}</td>
                      <td className="py-2.5 px-3 text-slate-400">{tx.date}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{tx.productName}</td>
                      <td className="py-2.5 px-3">{tx.type}</td>
                      <td className="py-2.5 px-3 font-black text-indigo-700">{tx.quantity}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{tx.reference}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 7: CUSTOMER ORDERS */}
        {selectedReport === 'customer_orders' && (
          <div>
            <div className="pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-base text-slate-900">E-Commerce Customer Order Log</h3>
              <p className="text-xs text-slate-400">All customer bookings and payment verifications</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Order ID</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Delivery Destination</th>
                    <th className="py-2.5 px-3">Payment</th>
                    <th className="py-2.5 px-3 text-right">Total (BDT)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {orders.map(o => (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">{o.id}</td>
                      <td className="py-2.5 px-3 text-slate-400">{o.createdAt}</td>
                      <td className="py-2.5 px-3 font-bold">{o.customerName}</td>
                      <td className="py-2.5 px-3 max-w-[200px] truncate">{o.deliveryAddress}</td>
                      <td className="py-2.5 px-3">{o.paymentMethod}</td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900">{formatBDT(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
