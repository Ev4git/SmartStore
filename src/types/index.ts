export type UserRole = 'ADMIN' | 'STAFF' | 'CUSTOMER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: UserRole;
  status: 'Active' | 'Pending Approval' | 'Inactive';
  lastLogin?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  brand: string;
  company: string;
  price: number; // in BDT (৳)
  oldPrice?: number;
  discount?: number; // percentage
  description: string;
  stock: number;
  minimumStock: number;
  unit: string;
  rating: number;
  ratingCount?: number;
  specifications: Record<string, string>;
  image: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isSpecialOffer?: boolean;
}

export type StockStatus = 'IN STOCK' | 'LOW STOCK' | 'OUT OF STOCK';

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  itemCount?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Ready for Pickup'
  | 'Delivered'
  | 'Cancelled';

export type DeliveryMethod = 'Home Delivery' | 'Receive from Showroom';
export type PaymentMethod = 'Cash on Delivery' | 'bKash' | 'Pay at Showroom';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  deliveryAddress: string;
  showroomLocation?: string;
  paymentMethod: PaymentMethod;
  bkashPhone?: string;
  bkashTxnId?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export type StockTransactionType =
  | 'ADD'
  | 'ISSUE'
  | 'REORDER'
  | 'CUSTOMER_PURCHASE'
  | 'ORDER_CANCELLED'
  | 'PURCHASE_ORDER_RECEIVED'
  | 'INVOICE_SALE';

export interface StockTransaction {
  id: string;
  productId: string;
  productName: string;
  type: StockTransactionType;
  quantity: number;
  previousStock: number;
  newStock: number;
  reference: string;
  notes: string;
  date: string;
  performedBy: string;
}

export type PurchaseOrderStatus = 'Pending' | 'Approved' | 'Received' | 'Cancelled';

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  date: string;
  expectedDate: string;
  items: PurchaseOrderItem[];
  totalAmount: number;
  status: PurchaseOrderStatus;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  category: string;
  balance?: number;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  orderCount: number;
  totalSpent: number;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface SalesInvoiceItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  total: number;
}

export interface SalesInvoice {
  id: string;
  customerName: string;
  customerPhone: string;
  date: string;
  items: SalesInvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  staffName: string;
  notes?: string;
}

export type NotificationType =
  | 'STOCK_LOW'
  | 'STOCK_OUT'
  | 'NEW_ORDER'
  | 'ORDER_CANCEL'
  | 'STOCK_ADD'
  | 'STOCK_ISSUE'
  | 'PURCHASE_RECEIVED'
  | 'INVOICE_GENERATED'
  | 'SYSTEM';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  date: string;
  read: boolean;
  link?: string;
}

export interface AppSettings {
  storeName: string;
  storeTagline: string;
  storePhone: string;
  storeEmail: string;
  storeAddress: string;
  currency: string;
  currencySymbol: string;
  defaultDeliveryFee: number;
  lowStockThreshold: number;
  showrooms: string[];
}
