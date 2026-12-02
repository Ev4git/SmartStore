import React from 'react';
import {
  Package,
  Layers,
  AlertTriangle,
  XCircle,
  TrendingUp,
  ShoppingCart,
  Clock,
  DollarSign,
  Truck,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { useApp } from '../../context/AppContext';
import { formatBDT, getStockStatus, getStockStatusBadgeClass, getOrderStatusBadgeClass } from '../../utils/helpers';
import { DashboardTab } from '../dashboard/DashboardLayout';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface AdminDashboardProps {
  onNavigateTab: (tab: DashboardTab) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateTab }) => {
  const {
    products,
    orders,
    stockTransactions,
    purchaseOrders,
    salesInvoices,
    reorderStock,
    suppliers,
  } = useApp();

  // Dynamic Metrics Calculation
  const totalProducts = products.length;
  const totalStockUnits = products.reduce((acc, p) => acc + p.stock, 0);
  const outOfStockItems = products.filter(p => p.stock === 0);
  const lowStockItems = products.filter(p => p.stock > 0 && p.stock <= p.minimumStock);
  const inStockItems = products.filter(p => p.stock > p.minimumStock);
  const inventoryValue = products.reduce((acc, p) => acc + p.price * p.stock, 0);

  // Sales totals from both Customer Orders (non-cancelled) and POS Invoices
  const customerOrdersRevenue = orders
    .filter(o => o.status !== 'Cancelled')
    .reduce((acc, o) => acc + o.total, 0);
  const posSalesRevenue = salesInvoices.reduce((acc, i) => acc + i.total, 0);
  const totalSalesRevenue = customerOrdersRevenue + posSalesRevenue;

  // Purchases totals from Purchase Orders
  const totalPurchasesCost = purchaseOrders
    .filter(p => p.status === 'Received' || p.status === 'Approved')
    .reduce((acc, p) => acc + p.totalAmount, 0);

  const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;

  // Chart 1: Stock Status Doughnut
  const stockDistributionData = {
    labels: ['In Stock (Healthy)', 'Low Stock Alert', 'Out of Stock'],
    datasets: [
      {
        data: [inStockItems.length, lowStockItems.length, outOfStockItems.length],
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
        borderWidth: 0,
      },
    ],
  };

  // Chart 2: Monthly Comparison (Sales vs Purchases)
  const salesComparisonData = {
    labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep (Current)'],
    datasets: [
      {
        label: 'Sales Revenue (৳)',
        data: [180000, 245000, 310000, 290000, totalSalesRevenue],
        backgroundColor: '#4F46E5',
        borderRadius: 6,
      },
      {
        label: 'Purchases Cost (৳)',
        data: [150000, 210000, 260000, 230000, totalPurchasesCost],
        backgroundColor: '#94A3B8',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md uppercase">
              System Operational
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">Smart Executive Dashboard</h1>
          <p className="text-xs text-slate-500">
            Real-time warehouse stock synchronization, customer storefront orders & POS metrics
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('products')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"
          >
            <span>Manage Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Products */}
        <div
          onClick={() => onNavigateTab('products')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Catalog Products</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{totalProducts}</div>
          <div className="flex items-center gap-1 text-[11px] text-indigo-600 font-semibold mt-1">
            <span>Across 12 Departments</span>
            <ArrowUpRight className="w-3 h-3" />
          </div>
        </div>

        {/* Card 2: Total Stock Units */}
        <div
          onClick={() => onNavigateTab('stock')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Stock Units</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{totalStockUnits.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Physical items in warehouse
          </div>
        </div>

        {/* Card 3: Low Stock Items */}
        <div
          onClick={() => onNavigateTab('stock')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-amber-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Low Stock Items</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2">{lowStockItems.length}</div>
          <div className="text-[11px] text-amber-700 font-medium mt-1">
            Needs immediate reordering
          </div>
        </div>

        {/* Card 4: Out of Stock */}
        <div
          onClick={() => onNavigateTab('stock')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-rose-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">Out of Stock</span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600 mt-2">{outOfStockItems.length}</div>
          <div className="text-[11px] text-rose-600 font-medium mt-1">
            Zero customer purchase capacity
          </div>
        </div>

        {/* Card 5: Total Sales (BDT) */}
        <div
          onClick={() => onNavigateTab('reports')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-emerald-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Total Sales Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{formatBDT(totalSalesRevenue)}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Orders ({orders.length}) + POS ({salesInvoices.length})
          </div>
        </div>

        {/* Card 6: Total Purchases Cost */}
        <div
          onClick={() => onNavigateTab('purchases')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Procurement Spend</span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{formatBDT(totalPurchasesCost)}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Purchase Orders ({purchaseOrders.length})
          </div>
        </div>

        {/* Card 7: Pending Customer Orders */}
        <div
          onClick={() => onNavigateTab('orders')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-blue-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Orders</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{pendingOrdersCount}</div>
          <div className="text-[11px] text-indigo-600 font-semibold mt-1">
            Total {orders.length} orders recorded
          </div>
        </div>

        {/* Card 8: Total Inventory Valuation */}
        <div
          onClick={() => onNavigateTab('stock')}
          className="p-5 rounded-2xl bg-gradient-to-br from-indigo-900 to-slate-900 text-white shadow-md hover:shadow-lg transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">Inventory Asset Valuation</span>
            <div className="w-9 h-9 rounded-xl bg-white/10 text-indigo-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-white mt-2">{formatBDT(inventoryValue)}</div>
          <div className="text-[11px] text-indigo-200 mt-1">
            Based on current retail valuation in BDT
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Sales vs Purchases Bar Chart (8 cols) */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-slate-900">Revenue & Procurement Trends</h3>
              <p className="text-xs text-slate-400">Monthly comparison in Bangladeshi Taka (৳)</p>
            </div>
            <button
              onClick={() => onNavigateTab('reports')}
              className="text-xs text-indigo-600 font-semibold hover:underline"
            >
              Detailed Report →
            </button>
          </div>
          <div className="h-64">
            <Bar
              data={salesComparisonData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'top' as const, labels: { boxWidth: 12, font: { size: 11 } } },
                },
              }}
            />
          </div>
        </div>

        {/* Stock Status Distribution Doughnut Chart (4 cols) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-base text-slate-900">Stock Health Ratio</h3>
              <span className="text-xs text-slate-400">{products.length} Items</span>
            </div>
            <p className="text-xs text-slate-400 mb-4">Live inventory threshold distribution</p>
            
            <div className="h-52 relative flex items-center justify-center">
              <Doughnut
                data={stockDistributionData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '70%',
                  plugins: {
                    legend: { position: 'bottom' as const, labels: { boxWidth: 10, font: { size: 10 } } },
                  },
                }}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-3 text-center text-xs">
            <div>
              <div className="font-black text-emerald-600">{inStockItems.length}</div>
              <div className="text-[10px] text-slate-400">Healthy</div>
            </div>
            <div>
              <div className="font-black text-amber-600">{lowStockItems.length}</div>
              <div className="text-[10px] text-slate-400">Low Stock</div>
            </div>
            <div>
              <div className="font-black text-rose-600">{outOfStockItems.length}</div>
              <div className="text-[10px] text-slate-400">Out of Stock</div>
            </div>
          </div>
        </div>
      </div>

      {/* Critical Stock Alerts Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-base text-slate-900">
              Low Stock & Out of Stock Urgent Warnings ({lowStockItems.length + outOfStockItems.length})
            </h3>
          </div>
          <button
            onClick={() => onNavigateTab('stock')}
            className="text-xs text-indigo-600 font-bold hover:underline"
          >
            Open Stock Center →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Item SKU</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Min. Required</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...outOfStockItems, ...lowStockItems].slice(0, 5).map(prod => {
                const status = getStockStatus(prod);

                return (
                  <tr key={prod.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-700">{prod.id}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{prod.name}</td>
                    <td className="py-3 px-4 text-slate-500">{prod.category}</td>
                    <td className="py-3 px-4 font-black text-rose-600">
                      {prod.stock} {prod.unit}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{prod.minimumStock} {prod.unit}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStockStatusBadgeClass(
                          status
                        )}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          const defaultSupp = suppliers[0]?.id || 'SUP-01';
                          reorderStock(prod.id, prod.minimumStock * 2, defaultSupp);
                          alert(`Reorder purchase order created for 10 units of ${prod.name}!`);
                        }}
                        className="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] border border-indigo-200 transition-colors"
                      >
                        + Reorder PO
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
