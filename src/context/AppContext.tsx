import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Product,
  Category,
  CartItem,
  Order,
  StockTransaction,
  PurchaseOrder,
  Supplier,
  CustomerProfile,
  SalesInvoice,
  NotificationItem,
  AppSettings,
  OrderStatus,
  PurchaseOrderStatus,
  UserRole,
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_USERS,
  INITIAL_SUPPLIERS,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_STOCK_TRANSACTIONS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_SALES_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
} from '../data/initialData';
import { generateId, getCurrentDateTime } from '../utils/helpers';

interface AppContextType {
  // Current user & Auth
  currentUser: User | null;
  login: (email: string, password?: string) => { success: boolean; message: string; role?: UserRole };
  register: (userData: { name: string; email: string; phone?: string; address?: string; password?: string; role?: UserRole }) => { success: boolean; message: string };
  logout: () => void;
  updateUserProfile: (data: Partial<User>) => void;

  // Catalog & Inventory
  products: Product[];
  categories: Category[];
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (name: string, description: string, icon?: string) => void;
  updateCategory: (id: string, name: string, description: string) => void;
  deleteCategory: (id: string) => void;

  // Stock operations
  addStock: (productId: string, quantity: number, notes?: string) => void;
  issueStock: (productId: string, quantity: number, notes?: string) => { success: boolean; message: string };
  reorderStock: (productId: string, quantity: number, supplierId: string, notes?: string) => void;
  stockTransactions: StockTransaction[];

  // Purchase Orders
  purchaseOrders: PurchaseOrder[];
  addPurchaseOrder: (po: Omit<PurchaseOrder, 'id'>) => void;
  updatePurchaseOrderStatus: (poId: string, newStatus: PurchaseOrderStatus) => void;

  // Cart & Wishlist
  cart: CartItem[];
  addToCart: (productId: string, quantity?: number) => { success: boolean; message: string };
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Orders
  orders: Order[];
  placeOrder: (orderData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryMethod: 'Home Delivery' | 'Receive from Showroom';
    deliveryAddress: string;
    showroomLocation?: string;
    paymentMethod: 'Cash on Delivery' | 'bKash' | 'Pay at Showroom';
    bkashPhone?: string;
    bkashTxnId?: string;
    notes?: string;
  }) => { success: boolean; orderId?: string; message: string };
  cancelOrder: (orderId: string) => { success: boolean; message: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Invoices & POS
  salesInvoices: SalesInvoice[];
  createSalesInvoice: (invoiceData: Omit<SalesInvoice, 'id'>) => { success: boolean; message: string; invoiceId?: string };

  // Stakeholders
  suppliers: Supplier[];
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  customers: CustomerProfile[];
  updateCustomer: (id: string, customer: Partial<CustomerProfile>) => void;
  deleteCustomer: (id: string) => void;

  users: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  changeUserRole: (id: string, newRole: UserRole) => void;
  toggleUserStatus: (id: string) => void;
  deleteUser: (id: string) => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;

  // Settings & System
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  createBackup: () => string;
  restoreBackup: (backupJson: string) => { success: boolean; message: string };
  resetToDefaultData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Safe LocalStorage Load
function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return defaultValue;
    return JSON.parse(saved);
  } catch (error) {
    console.error(`Failed to load ${key} from LocalStorage`, error);
    return defaultValue;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    loadFromStorage<User | null>('sip_currentUser', null)
  );

  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage<Product[]>('sip_products', INITIAL_PRODUCTS)
  );

  const [categories, setCategories] = useState<Category[]>(() =>
    loadFromStorage<Category[]>('sip_categories', INITIAL_CATEGORIES)
  );

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>('sip_cart', [])
  );

  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadFromStorage<string[]>('sip_wishlist', ['PRD-1001', 'PRD-1004'])
  );

  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage<Order[]>('sip_orders', INITIAL_ORDERS)
  );

  const [stockTransactions, setStockTransactions] = useState<StockTransaction[]>(() =>
    loadFromStorage<StockTransaction[]>('sip_stockTransactions', INITIAL_STOCK_TRANSACTIONS)
  );

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() =>
    loadFromStorage<PurchaseOrder[]>('sip_purchaseOrders', INITIAL_PURCHASE_ORDERS)
  );

  const [suppliers, setSuppliers] = useState<Supplier[]>(() =>
    loadFromStorage<Supplier[]>('sip_suppliers', INITIAL_SUPPLIERS)
  );

  const [customers, setCustomers] = useState<CustomerProfile[]>(() =>
    loadFromStorage<CustomerProfile[]>('sip_customers', INITIAL_CUSTOMERS)
  );

  const [users, setUsers] = useState<User[]>(() =>
    loadFromStorage<User[]>('sip_users', INITIAL_USERS)
  );

  const [salesInvoices, setSalesInvoices] = useState<SalesInvoice[]>(() =>
    loadFromStorage<SalesInvoice[]>('sip_salesInvoices', INITIAL_SALES_INVOICES)
  );

  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadFromStorage<NotificationItem[]>('sip_notifications', INITIAL_NOTIFICATIONS)
  );

  const [settings, setSettings] = useState<AppSettings>(() =>
    loadFromStorage<AppSettings>('sip_settings', INITIAL_SETTINGS)
  );

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('sip_currentUser', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('sip_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sip_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('sip_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('sip_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('sip_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('sip_stockTransactions', JSON.stringify(stockTransactions));
  }, [stockTransactions]);

  useEffect(() => {
    localStorage.setItem('sip_purchaseOrders', JSON.stringify(purchaseOrders));
  }, [purchaseOrders]);

  useEffect(() => {
    localStorage.setItem('sip_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('sip_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('sip_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('sip_salesInvoices', JSON.stringify(salesInvoices));
  }, [salesInvoices]);

  useEffect(() => {
    localStorage.setItem('sip_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('sip_settings', JSON.stringify(settings));
  }, [settings]);

  // Helper to add internal notification
  const addNotification = (title: string, message: string, type: NotificationItem['type'], link?: string) => {
    const newNotif: NotificationItem = {
      id: generateId('NOTIF'),
      title,
      message,
      type,
      date: getCurrentDateTime(),
      read: false,
      link,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // AUTHENTICATION: Auto-detects role from stored user credentials
  const login = (email: string, _password?: string): { success: boolean; message: string; role?: UserRole } => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = users.find(u => u.email.toLowerCase() === cleanEmail);

    if (!existing) {
      // Demo fallback checks if user typed demo emails
      if (cleanEmail === 'admin@inventory.com') {
        const adminUser: User = {
          id: 'USR-ADMIN',
          name: 'System Administrator',
          email: 'admin@inventory.com',
          role: 'ADMIN',
          status: 'Active',
          lastLogin: getCurrentDateTime(),
          createdAt: '2025-01-01',
        };
        setCurrentUser(adminUser);
        return { success: true, message: 'Logged in as Admin successfully', role: 'ADMIN' };
      }
      if (cleanEmail === 'staff@inventory.com') {
        const staffUser: User = {
          id: 'USR-STAFF',
          name: 'Inventory Staff Member',
          email: 'staff@inventory.com',
          role: 'STAFF',
          status: 'Active',
          lastLogin: getCurrentDateTime(),
          createdAt: '2025-01-01',
        };
        setCurrentUser(staffUser);
        return { success: true, message: 'Logged in as Staff successfully', role: 'STAFF' };
      }
      if (cleanEmail === 'customer@inventory.com') {
        const customerUser: User = {
          id: 'USR-CUSTOMER',
          name: 'Demo Customer',
          email: 'customer@inventory.com',
          role: 'CUSTOMER',
          status: 'Active',
          lastLogin: getCurrentDateTime(),
          createdAt: '2025-01-01',
        };
        setCurrentUser(customerUser);
        return { success: true, message: 'Logged in as Customer successfully', role: 'CUSTOMER' };
      }
      return { success: false, message: 'Invalid credentials. User not found.' };
    }

    if (existing.status === 'Inactive') {
      return { success: false, message: 'This account has been deactivated. Please contact administrator.' };
    }

    if (existing.status === 'Pending Approval') {
      return { success: false, message: 'Your account is pending administrator approval.' };
    }

    // Update last login
    const updatedUser = { ...existing, lastLogin: getCurrentDateTime() };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => (u.id === existing.id ? updatedUser : u)));

    return {
      success: true,
      message: `Welcome back, ${existing.name}! Logged in as ${existing.role}.`,
      role: existing.role,
    };
  };

  const register = (userData: {
    name: string;
    email: string;
    phone?: string;
    address?: string;
    password?: string;
    role?: UserRole;
  }) => {
    const cleanEmail = userData.email.trim().toLowerCase();
    if (!cleanEmail || !userData.name.trim()) {
      return { success: false, message: 'Please provide full name and email.' };
    }

    const emailExists = users.some(u => u.email.toLowerCase() === cleanEmail);
    if (emailExists) {
      return { success: false, message: 'An account with this email address already exists.' };
    }

    // Target role: Customer is active immediately. Staff/Admin requires approval
    const role: UserRole = userData.role || 'CUSTOMER';
    const status = role === 'CUSTOMER' ? 'Active' : 'Pending Approval';

    const newUser: User = {
      id: generateId('USR'),
      name: userData.name.trim(),
      email: cleanEmail,
      phone: userData.phone?.trim() || '',
      address: userData.address?.trim() || '',
      role,
      status,
      lastLogin: role === 'CUSTOMER' ? getCurrentDateTime() : undefined,
      createdAt: getCurrentDateTime(),
    };

    setUsers(prev => [newUser, ...prev]);

    // Also register in customer profiles if customer
    if (role === 'CUSTOMER') {
      const newCustomerProfile: CustomerProfile = {
        id: generateId('CUST'),
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone || '',
        address: newUser.address || '',
        orderCount: 0,
        totalSpent: 0,
        status: 'Active',
        createdAt: getCurrentDateTime(),
      };
      setCustomers(prev => [newCustomerProfile, ...prev]);
      setCurrentUser(newUser); // Automatically log in customer
      addNotification('New Customer Registered', `${newUser.name} created a new shopping account.`, 'SYSTEM');
      return { success: true, message: 'Registration successful! You are now logged in.' };
    } else {
      addNotification('New Staff/Admin Registration', `${newUser.name} applied for a ${role} role. Pending Admin approval.`, 'SYSTEM');
      return {
        success: true,
        message: 'Account created! Since this is a Staff/Admin account, it will be marked as "Pending Approval" until approved by Admin.',
      };
    }
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateUserProfile = (data: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...data };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => (u.id === currentUser.id ? updated : u)));
  };

  // PRODUCT CRUD
  const addProduct = (productData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...productData,
      id: generateId('PRD'),
    };
    setProducts(prev => [newProduct, ...prev]);
    addNotification('New Product Added', `${newProduct.name} was added to the catalog with ${newProduct.stock} ${newProduct.unit}.`, 'STOCK_ADD');
    return newProduct;
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts(prev =>
      prev.map(p => {
        if (p.id === id) {
          const updated = { ...p, ...updatedFields };
          // Check stock threshold alerts if stock was modified
          if (updatedFields.stock !== undefined) {
            if (updated.stock === 0) {
              addNotification('Out of Stock Warning', `${updated.name} has run out of stock!`, 'STOCK_OUT');
            } else if (updated.stock <= updated.minimumStock) {
              addNotification('Low Stock Alert', `${updated.name} is running low (${updated.stock} left).`, 'STOCK_LOW');
            }
          }
          return updated;
        }
        return p;
      })
    );
  };

  const deleteProduct = (id: string) => {
    const target = products.find(p => p.id === id);
    setProducts(prev => prev.filter(p => p.id !== id));
    // Also remove from cart & wishlist
    setCart(prev => prev.filter(c => c.product.id !== id));
    setWishlist(prev => prev.filter(wId => wId !== id));
    if (target) {
      addNotification('Product Deleted', `${target.name} (${target.id}) was removed from inventory.`, 'SYSTEM');
    }
  };

  // CATEGORY MANAGEMENT
  const addCategory = (name: string, description: string, icon = 'Package') => {
    const newCat: Category = {
      id: generateId('CAT'),
      name: name.trim(),
      description: description.trim(),
      icon,
    };
    setCategories(prev => [...prev, newCat]);
  };

  const updateCategory = (id: string, name: string, description: string) => {
    setCategories(prev =>
      prev.map(c => (c.id === id ? { ...c, name: name.trim(), description: description.trim() } : c))
    );
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // CART OPERATIONS (with stock boundary validation)
  const addToCart = (productId: string, quantity = 1) => {
    const product = products.find(p => p.id === productId);
    if (!product) {
      return { success: false, message: 'Product not found.' };
    }
    if (product.stock <= 0) {
      return { success: false, message: 'Sorry, this product is currently Out of Stock.' };
    }

    const existingIndex = cart.findIndex(item => item.product.id === productId);
    let newCart = [...cart];

    if (existingIndex > -1) {
      const currentQty = newCart[existingIndex].quantity;
      const desiredQty = currentQty + quantity;
      if (desiredQty > product.stock) {
        return {
          success: false,
          message: `Cannot add more. Only ${product.stock} units available in stock.`,
        };
      }
      newCart[existingIndex] = {
        ...newCart[existingIndex],
        quantity: desiredQty,
        product, // refresh with latest product details
      };
    } else {
      if (quantity > product.stock) {
        return {
          success: false,
          message: `Cannot add ${quantity} units. Only ${product.stock} in stock.`,
        };
      }
      newCart.push({ product, quantity });
    }

    setCart(newCart);
    return { success: true, message: `Added ${product.name} to cart.` };
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    // Bound quantity by stock
    const safeQty = Math.min(quantity, product.stock);

    setCart(prev =>
      prev.map(item =>
        item.product.id === productId
          ? { ...item, quantity: safeQty, product }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // WISHLIST
  const toggleWishlist = (productId: string) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  // STOCK MANAGEMENT OPERATIONS
  const addStock = (productId: string, quantity: number, notes = 'Manual stock addition') => {
    const product = products.find(p => p.id === productId);
    if (!product || quantity <= 0) return;

    const previousStock = product.stock;
    const newStock = previousStock + quantity;

    // Update product stock
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, stock: newStock } : p))
    );

    // Log transaction
    const newTx: StockTransaction = {
      id: generateId('STX'),
      productId: product.id,
      productName: product.name,
      type: 'ADD',
      quantity,
      previousStock,
      newStock,
      reference: 'MANUAL-ADD',
      notes,
      date: getCurrentDateTime(),
      performedBy: currentUser ? currentUser.name : 'Administrator',
    };
    setStockTransactions(prev => [newTx, ...prev]);

    addNotification(
      'Stock Added',
      `Added ${quantity} ${product.unit} to ${product.name}. Current stock: ${newStock}.`,
      'STOCK_ADD'
    );
  };

  const issueStock = (productId: string, quantity: number, notes = 'Stock issued') => {
    const product = products.find(p => p.id === productId);
    if (!product) return { success: false, message: 'Product not found.' };
    if (quantity <= 0) return { success: false, message: 'Quantity must be greater than zero.' };
    if (product.stock < quantity) {
      return { success: false, message: `Insufficient stock! Only ${product.stock} available.` };
    }

    const previousStock = product.stock;
    const newStock = previousStock - quantity;

    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, stock: newStock } : p))
    );

    const newTx: StockTransaction = {
      id: generateId('STX'),
      productId: product.id,
      productName: product.name,
      type: 'ISSUE',
      quantity,
      previousStock,
      newStock,
      reference: 'MANUAL-ISSUE',
      notes,
      date: getCurrentDateTime(),
      performedBy: currentUser ? currentUser.name : 'Staff Member',
    };
    setStockTransactions(prev => [newTx, ...prev]);

    // Check alerts
    if (newStock === 0) {
      addNotification('Out of Stock Warning', `${product.name} is now completely out of stock!`, 'STOCK_OUT');
    } else if (newStock <= product.minimumStock) {
      addNotification('Low Stock Alert', `${product.name} dropped to ${newStock} units (Threshold: ${product.minimumStock}).`, 'STOCK_LOW');
    } else {
      addNotification('Stock Issued', `Issued ${quantity} units of ${product.name}. Remaining: ${newStock}.`, 'STOCK_ISSUE');
    }

    return { success: true, message: `Successfully issued ${quantity} units of ${product.name}.` };
  };

  const reorderStock = (productId: string, quantity: number, supplierId: string, notes = 'Reorder request') => {
    const product = products.find(p => p.id === productId);
    const supplier = suppliers.find(s => s.id === supplierId);
    if (!product || !supplier || quantity <= 0) return;

    // Create PO
    const newPO: PurchaseOrder = {
      id: generateId('PO'),
      supplierId: supplier.id,
      supplierName: supplier.name,
      date: getCurrentDateTime().split(' ')[0],
      expectedDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      items: [
        {
          productId: product.id,
          productName: product.name,
          quantity,
          unitCost: Math.round(product.price * 0.8), // estimated cost
          total: Math.round(product.price * 0.8 * quantity),
        },
      ],
      totalAmount: Math.round(product.price * 0.8 * quantity),
      status: 'Pending',
      notes,
    };

    setPurchaseOrders(prev => [newPO, ...prev]);

    const tx: StockTransaction = {
      id: generateId('STX'),
      productId: product.id,
      productName: product.name,
      type: 'REORDER',
      quantity,
      previousStock: product.stock,
      newStock: product.stock,
      reference: newPO.id,
      notes: `Reorder of ${quantity} units placed with ${supplier.name}.`,
      date: getCurrentDateTime(),
      performedBy: currentUser ? currentUser.name : 'Administrator',
    };
    setStockTransactions(prev => [tx, ...prev]);

    addNotification('Reorder Initiated', `Purchase order ${newPO.id} created for ${quantity}x ${product.name}.`, 'SYSTEM');
  };

  // PURCHASE ORDERS
  const addPurchaseOrder = (poData: Omit<PurchaseOrder, 'id'>) => {
    const newPO: PurchaseOrder = {
      ...poData,
      id: generateId('PO'),
    };
    setPurchaseOrders(prev => [newPO, ...prev]);
    addNotification('Purchase Order Created', `PO ${newPO.id} raised for ${newPO.supplierName} (Total: ৳${newPO.totalAmount.toLocaleString()}).`, 'SYSTEM');
  };

  const updatePurchaseOrderStatus = (poId: string, newStatus: PurchaseOrderStatus) => {
    const po = purchaseOrders.find(p => p.id === poId);
    if (!po) return;

    // If changing to 'Received' from another state, increment stock for all items in PO!
    if (newStatus === 'Received' && po.status !== 'Received') {
      po.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          const prev = prod.stock;
          const next = prev + item.quantity;
          setProducts(prevProds =>
            prevProds.map(p => (p.id === prod.id ? { ...p, stock: next } : p))
          );

          // Log stock tx
          const tx: StockTransaction = {
            id: generateId('STX'),
            productId: prod.id,
            productName: prod.name,
            type: 'PURCHASE_ORDER_RECEIVED',
            quantity: item.quantity,
            previousStock: prev,
            newStock: next,
            reference: po.id,
            notes: `Received from PO shipment (${po.supplierName})`,
            date: getCurrentDateTime(),
            performedBy: currentUser ? currentUser.name : 'System Inventory',
          };
          setStockTransactions(prevTx => [tx, ...prevTx]);
        }
      });

      addNotification(
        'Purchase Order Received & Stock Updated',
        `PO ${po.id} marked as received. Inventory stocks automatically replenished!`,
        'PURCHASE_RECEIVED'
      );
    }

    setPurchaseOrders(prev =>
      prev.map(p => (p.id === poId ? { ...p, status: newStatus } : p))
    );
  };

  // CHECKOUT & PLACE ORDER (Decreases stock & creates stock transactions)
  const placeOrder = (orderData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryMethod: 'Home Delivery' | 'Receive from Showroom';
    deliveryAddress: string;
    showroomLocation?: string;
    paymentMethod: 'Cash on Delivery' | 'bKash' | 'Pay at Showroom';
    bkashPhone?: string;
    bkashTxnId?: string;
    notes?: string;
  }) => {
    if (cart.length === 0) {
      return { success: false, message: 'Cart is empty.' };
    }

    // Verify stock availability for each item in cart
    for (const item of cart) {
      const prod = products.find(p => p.id === item.product.id);
      if (!prod || prod.stock < item.quantity) {
        return {
          success: false,
          message: `Insufficient stock for "${item.product.name}". Only ${prod ? prod.stock : 0} available.`,
        };
      }
    }

    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const deliveryFee = orderData.deliveryMethod === 'Receive from Showroom' ? 0 : settings.defaultDeliveryFee;
    const discount = 0;
    const total = subtotal + deliveryFee - discount;

    const newOrderId = generateId('ORD');

    const newOrder: Order = {
      id: newOrderId,
      customerId: currentUser?.id,
      customerName: orderData.customerName.trim(),
      customerEmail: orderData.customerEmail.trim(),
      customerPhone: orderData.customerPhone.trim(),
      deliveryMethod: orderData.deliveryMethod,
      deliveryAddress: orderData.deliveryAddress.trim(),
      showroomLocation: orderData.showroomLocation,
      paymentMethod: orderData.paymentMethod,
      bkashPhone: orderData.bkashPhone,
      bkashTxnId: orderData.bkashTxnId,
      items: cart.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.image,
      })),
      subtotal,
      deliveryFee,
      discount,
      total,
      status: 'Pending',
      notes: orderData.notes,
      createdAt: getCurrentDateTime(),
    };

    // 1. Reduce inventory stock for all products
    const updatedProducts = products.map(prod => {
      const cartItem = cart.find(c => c.product.id === prod.id);
      if (cartItem) {
        const nextStock = Math.max(0, prod.stock - cartItem.quantity);
        return { ...prod, stock: nextStock };
      }
      return prod;
    });
    setProducts(updatedProducts);

    // 2. Create stock transactions
    const newTxList: StockTransaction[] = cart.map(item => {
      const currentProd = products.find(p => p.id === item.product.id);
      const prevStock = currentProd ? currentProd.stock : item.quantity;
      const nextStock = Math.max(0, prevStock - item.quantity);
      return {
        id: generateId('STX'),
        productId: item.product.id,
        productName: item.product.name,
        type: 'CUSTOMER_PURCHASE',
        quantity: item.quantity,
        previousStock: prevStock,
        newStock: nextStock,
        reference: newOrderId,
        notes: `Customer Order (${orderData.customerName}) via ${orderData.paymentMethod}`,
        date: getCurrentDateTime(),
        performedBy: 'Customer E-Commerce Checkout',
      };
    });
    setStockTransactions(prev => [...newTxList, ...prev]);

    // 3. Save order
    setOrders(prev => [newOrder, ...prev]);

    // 4. Update customer profile stats
    setCustomers(prev =>
      prev.map(c => {
        if (c.email.toLowerCase() === orderData.customerEmail.toLowerCase()) {
          return {
            ...c,
            orderCount: c.orderCount + 1,
            totalSpent: c.totalSpent + total,
          };
        }
        return c;
      })
    );

    // 5. Clear cart
    clearCart();

    // 6. Generate notifications
    addNotification(
      'New Customer Order Received',
      `Order #${newOrderId} received from ${orderData.customerName} for ৳${total.toLocaleString('en-BD')}.`,
      'NEW_ORDER',
      '/admin/orders'
    );

    // Check if any product became low or out of stock
    cart.forEach(item => {
      const prod = updatedProducts.find(p => p.id === item.product.id);
      if (prod) {
        if (prod.stock === 0) {
          addNotification('Out of Stock Warning', `${prod.name} has run out of stock after order #${newOrderId}!`, 'STOCK_OUT');
        } else if (prod.stock <= prod.minimumStock) {
          addNotification('Low Stock Alert', `${prod.name} has reached low stock (${prod.stock} left).`, 'STOCK_LOW');
        }
      }
    });

    return {
      success: true,
      orderId: newOrderId,
      message: 'Order placed successfully! Stock has been allocated and your receipt is ready.',
    };
  };

  // CANCEL ORDER (Restores stock!)
  const cancelOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return { success: false, message: 'Order not found.' };

    if (order.status !== 'Pending' && order.status !== 'Confirmed') {
      return {
        success: false,
        message: `Cannot cancel order #${orderId} because it is already "${order.status}".`,
      };
    }

    // 1. Restore product stock
    setProducts(prevProducts =>
      prevProducts.map(prod => {
        const orderItem = order.items.find(i => i.productId === prod.id);
        if (orderItem) {
          return { ...prod, stock: prod.stock + orderItem.quantity };
        }
        return prod;
      })
    );

    // 2. Log stock transaction
    const returnTxList: StockTransaction[] = order.items.map(item => {
      const curr = products.find(p => p.id === item.productId);
      const prev = curr ? curr.stock : 0;
      const next = prev + item.quantity;
      return {
        id: generateId('STX'),
        productId: item.productId,
        productName: item.name,
        type: 'ORDER_CANCELLED',
        quantity: item.quantity,
        previousStock: prev,
        newStock: next,
        reference: orderId,
        notes: `Stock returned to inventory upon order cancellation by ${currentUser ? currentUser.name : 'Customer'}`,
        date: getCurrentDateTime(),
        performedBy: currentUser ? currentUser.name : 'Customer Self-Service',
      };
    });
    setStockTransactions(prev => [...returnTxList, ...prev]);

    // 3. Update order status
    setOrders(prev =>
      prev.map(o => (o.id === orderId ? { ...o, status: 'Cancelled', updatedAt: getCurrentDateTime() } : o))
    );

    // 4. Notification
    addNotification(
      'Order Cancelled & Stock Restored',
      `Order #${orderId} was cancelled. Inventory stocks for all ${order.items.length} items have been restored.`,
      'ORDER_CANCEL'
    );

    return { success: true, message: `Order #${orderId} cancelled and product stock restored.` };
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev =>
      prev.map(o => (o.id === orderId ? { ...o, status, updatedAt: getCurrentDateTime() } : o))
    );
    addNotification('Order Status Updated', `Order #${orderId} status changed to "${status}".`, 'NEW_ORDER');
  };

  // POS / SALES INVOICE (Reduces stock immediately)
  const createSalesInvoice = (invoiceData: Omit<SalesInvoice, 'id'>) => {
    // Validate stock
    for (const item of invoiceData.items) {
      const prod = products.find(p => p.id === item.productId);
      if (!prod || prod.stock < item.quantity) {
        return {
          success: false,
          message: `Insufficient stock for "${item.productName}". Available: ${prod ? prod.stock : 0}.`,
        };
      }
    }

    const invoiceId = generateId('INV-2026');
    const newInvoice: SalesInvoice = {
      ...invoiceData,
      id: invoiceId,
    };

    // Deduct stock
    setProducts(prev =>
      prev.map(prod => {
        const item = invoiceData.items.find(i => i.productId === prod.id);
        if (item) {
          return { ...prod, stock: Math.max(0, prod.stock - item.quantity) };
        }
        return prod;
      })
    );

    // Record transactions
    const txs: StockTransaction[] = invoiceData.items.map(item => {
      const prod = products.find(p => p.id === item.productId);
      const prev = prod ? prod.stock : item.quantity;
      const next = Math.max(0, prev - item.quantity);
      return {
        id: generateId('STX'),
        productId: item.productId,
        productName: item.productName,
        type: 'INVOICE_SALE',
        quantity: item.quantity,
        previousStock: prev,
        newStock: next,
        reference: invoiceId,
        notes: `POS Retail Sale by ${invoiceData.staffName}`,
        date: getCurrentDateTime(),
        performedBy: invoiceData.staffName,
      };
    });
    setStockTransactions(prev => [...txs, ...prev]);

    setSalesInvoices(prev => [newInvoice, ...prev]);

    addNotification(
      'Retail Invoice Created',
      `Invoice #${invoiceId} generated for ৳${invoiceData.total.toLocaleString()} by ${invoiceData.staffName}.`,
      'INVOICE_GENERATED'
    );

    return { success: true, message: 'Sales invoice created successfully.', invoiceId };
  };

  // SUPPLIERS
  const addSupplier = (supplierData: Omit<Supplier, 'id'>) => {
    const newSupp: Supplier = { ...supplierData, id: generateId('SUP') };
    setSuppliers(prev => [...prev, newSupp]);
  };

  const updateSupplier = (id: string, data: Partial<Supplier>) => {
    setSuppliers(prev => prev.map(s => (s.id === id ? { ...s, ...data } : s)));
  };

  const deleteSupplier = (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
  };

  // CUSTOMERS
  const updateCustomer = (id: string, data: Partial<CustomerProfile>) => {
    setCustomers(prev => prev.map(c => (c.id === id ? { ...c, ...data } : c)));
  };

  const deleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
  };

  // USERS (Admin Only)
  const addUser = (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: generateId('USR'),
      createdAt: getCurrentDateTime(),
    };
    setUsers(prev => [newUser, ...prev]);
  };

  const updateUser = (id: string, data: Partial<User>) => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, ...data } : u)));
    if (currentUser?.id === id) {
      setCurrentUser(prev => (prev ? { ...prev, ...data } : null));
    }
  };

  const changeUserRole = (id: string, newRole: UserRole) => {
    updateUser(id, { role: newRole });
  };

  const toggleUserStatus = (id: string) => {
    const user = users.find(u => u.id === id);
    if (!user) return;
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    updateUser(id, { status: nextStatus });
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  // NOTIFICATIONS
  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // SETTINGS & BACKUP/RESTORE
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const createBackup = () => {
    const snapshot = {
      timestamp: new Date().toISOString(),
      products,
      categories,
      orders,
      stockTransactions,
      purchaseOrders,
      suppliers,
      customers,
      users,
      salesInvoices,
      notifications,
      settings,
    };
    return JSON.stringify(snapshot, null, 2);
  };

  const restoreBackup = (backupJson: string) => {
    try {
      const data = JSON.parse(backupJson);
      if (!data || !Array.isArray(data.products) || !Array.isArray(data.users)) {
        return { success: false, message: 'Invalid backup format. Missing core datasets.' };
      }
      if (data.products) setProducts(data.products);
      if (data.categories) setCategories(data.categories);
      if (data.orders) setOrders(data.orders);
      if (data.stockTransactions) setStockTransactions(data.stockTransactions);
      if (data.purchaseOrders) setPurchaseOrders(data.purchaseOrders);
      if (data.suppliers) setSuppliers(data.suppliers);
      if (data.customers) setCustomers(data.customers);
      if (data.users) setUsers(data.users);
      if (data.salesInvoices) setSalesInvoices(data.salesInvoices);
      if (data.notifications) setNotifications(data.notifications);
      if (data.settings) setSettings(data.settings);

      return { success: true, message: 'Backup snapshot restored successfully!' };
    } catch (e) {
      return { success: false, message: 'Failed to parse JSON backup file.' };
    }
  };

  const resetToDefaultData = () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setOrders(INITIAL_ORDERS);
    setStockTransactions(INITIAL_STOCK_TRANSACTIONS);
    setPurchaseOrders(INITIAL_PURCHASE_ORDERS);
    setSuppliers(INITIAL_SUPPLIERS);
    setCustomers(INITIAL_CUSTOMERS);
    setUsers(INITIAL_USERS);
    setSalesInvoices(INITIAL_SALES_INVOICES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_SETTINGS);
    setCart([]);
    setWishlist(['PRD-1001', 'PRD-1004']);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        register,
        logout,
        updateUserProfile,
        products,
        categories,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        addStock,
        issueStock,
        reorderStock,
        stockTransactions,
        purchaseOrders,
        addPurchaseOrder,
        updatePurchaseOrderStatus,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isInWishlist,
        orders,
        placeOrder,
        cancelOrder,
        updateOrderStatus,
        salesInvoices,
        createSalesInvoice,
        suppliers,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        customers,
        updateCustomer,
        deleteCustomer,
        users,
        addUser,
        updateUser,
        changeUserRole,
        toggleUserStatus,
        deleteUser,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
        settings,
        updateSettings,
        createBackup,
        restoreBackup,
        resetToDefaultData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
