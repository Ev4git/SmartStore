import { Product, StockStatus } from '../types';

export function formatBDT(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '৳0';
  }
  return `৳${Math.round(amount).toLocaleString('en-BD')}`;
}

export function getStockStatus(product: Product): StockStatus {
  if (!product || product.stock <= 0) {
    return 'OUT OF STOCK';
  }
  if (product.stock <= product.minimumStock) {
    return 'LOW STOCK';
  }
  return 'IN STOCK';
}

export function getStockStatusBadgeClass(status: StockStatus): string {
  switch (status) {
    case 'OUT OF STOCK':
      return 'bg-red-100 text-red-700 border-red-200';
    case 'LOW STOCK':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'IN STOCK':
    default:
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
  }
}

export function getOrderStatusBadgeClass(status: string): string {
  switch (status) {
    case 'Pending':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Confirmed':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Processing':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'Shipped':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'Ready for Pickup':
      return 'bg-cyan-100 text-cyan-800 border-cyan-200';
    case 'Delivered':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
}

export function generateId(prefix: string): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${randomNum}`;
}

export function getCurrentDateTime(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function exportToCSV(filename: string, rows: Record<string, any>[]): void {
  if (!rows || !rows.length) {
    return;
  }
  const separator = ',';
  const keys = Object.keys(rows[0]);
  const csvContent =
    keys.join(separator) +
    '\n' +
    rows
      .map(row => {
        return keys
          .map(k => {
            let cell = row[k] === null || row[k] === undefined ? '' : row[k];
            cell = cell instanceof Date ? cell.toLocaleString() : cell.toString();
            cell = cell.replace(/"/g, '""');
            if (cell.search(/("|,|\n)/g) >= 0) {
              cell = `"${cell}"`;
            }
            return cell;
          })
          .join(separator);
      })
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
