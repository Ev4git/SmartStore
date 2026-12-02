/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { CustomerNavbar } from './components/layout/CustomerNavbar';
import { CategoryDrawer } from './components/layout/CategoryDrawer';
import { Footer } from './components/layout/Footer';
import { StorefrontCatalog } from './components/customer/StorefrontCatalog';
import { ProductDetailsModal } from './components/customer/ProductDetailsModal';
import { CartDrawer } from './components/customer/CartDrawer';
import { CheckoutModal } from './components/customer/CheckoutModal';
import { MyOrdersView } from './components/customer/MyOrdersView';
import { CustomerProfileView } from './components/customer/CustomerProfileView';
import { WishlistView } from './components/customer/WishlistView';
import { AuthModal } from './components/auth/AuthModal';

// Dashboard imports
import { DashboardLayout, DashboardTab } from './components/dashboard/DashboardLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ProductManagement } from './components/admin/ProductManagement';
import { StockManagement } from './components/admin/StockManagement';
import { PurchaseManagement } from './components/admin/PurchaseManagement';
import { OrderManagement } from './components/admin/OrderManagement';
import { SupplierManagement } from './components/admin/SupplierManagement';
import { CustomerManagement } from './components/admin/CustomerManagement';
import { UserManagement } from './components/admin/UserManagement';
import { ReportsManagement } from './components/admin/ReportsManagement';
import { NotificationsManagement } from './components/admin/NotificationsManagement';
import { BackupManagement } from './components/admin/BackupManagement';
import { SettingsManagement } from './components/admin/SettingsManagement';
import { StaffSalesInvoice } from './components/staff/StaffSalesInvoice';

import { Product, UserRole } from './types';

type MainView = 'storefront' | 'my_orders' | 'profile' | 'wishlist' | 'dashboard';

const MainAppContent: React.FC = () => {
  const { currentUser, addToCart } = useApp();

  // Primary active screen
  const [currentView, setCurrentView] = useState<MainView>('storefront');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('dashboard');

  // Search & Category filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modals
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'login' | 'register'>('login');
  const [authPresetRole, setAuthPresetRole] = useState<UserRole | undefined>(undefined);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Open Auth modal with specific tab and preset role
  const handleOpenAuth = (tab: 'login' | 'register' = 'login', role?: UserRole) => {
    setAuthDefaultTab(tab);
    setAuthPresetRole(role);
    setIsAuthOpen(true);
  };

  // When Buy Now is clicked on product details:
  // Adds product to cart with chosen quantity and immediately opens checkout
  const handleBuyNow = (product: Product, quantity: number) => {
    addToCart(product.id, quantity);
    setSelectedProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleLoginSuccess = (role: UserRole) => {
    if (role === 'ADMIN' || role === 'STAFF') {
      // Promptly open dashboard for convenience of testing
      setCurrentView('dashboard');
      setDashboardTab('dashboard');
    } else {
      // Customer stays on shopping storefront
      setCurrentView('storefront');
    }
  };

  const handleGoToDashboard = () => {
    if (!currentUser) {
      handleOpenAuth('login', 'ADMIN');
      return;
    }
    if (currentUser.role === 'CUSTOMER') {
      alert('Access restricted: Customer accounts do not have staff/admin permissions.');
      return;
    }
    setCurrentView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* If in Dashboard view, render the Admin/Staff Dashboard */}
      {currentView === 'dashboard' ? (
        <DashboardLayout
          currentTab={dashboardTab}
          onSelectTab={setDashboardTab}
          onReturnToStore={() => setCurrentView('storefront')}
        >
          {dashboardTab === 'dashboard' && <AdminDashboard onNavigateTab={setDashboardTab} />}
          {dashboardTab === 'products' && <ProductManagement />}
          {dashboardTab === 'stock' && <StockManagement />}
          {dashboardTab === 'pos_invoice' && <StaffSalesInvoice />}
          {dashboardTab === 'orders' && <OrderManagement />}
          {dashboardTab === 'purchases' && <PurchaseManagement />}
          {dashboardTab === 'suppliers' && <SupplierManagement />}
          {dashboardTab === 'customers' && <CustomerManagement />}
          {dashboardTab === 'users' && <UserManagement />}
          {dashboardTab === 'reports' && <ReportsManagement />}
          {dashboardTab === 'notifications' && <NotificationsManagement />}
          {dashboardTab === 'backup' && <BackupManagement />}
          {dashboardTab === 'settings' && <SettingsManagement />}
        </DashboardLayout>
      ) : (
        /* Otherwise, render Customer Shopping Storefront */
        <div className="flex-1 flex flex-col">
          {/* Top Storefront Navbar */}
          <CustomerNavbar
            onOpenCategories={() => setIsCategoryDrawerOpen(true)}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenWishlist={() => setCurrentView('wishlist')}
            onOpenAuth={handleOpenAuth}
            onOpenProfile={() => {
              if (!currentUser) {
                handleOpenAuth('login', 'CUSTOMER');
              } else {
                setCurrentView('profile');
              }
            }}
            onOpenMyOrders={() => setCurrentView('my_orders')}
            onGoToDashboard={handleGoToDashboard}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onLogoClick={() => {
              setCurrentView('storefront');
              setSelectedCategory('');
              setSearchQuery('');
            }}
          />

          {/* Main Body depending on Customer View */}
          <main className="flex-1">
            {currentView === 'storefront' && (
              <StorefrontCatalog
                searchQuery={searchQuery}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                onViewProduct={product => setSelectedProduct(product)}
                onOpenCategories={() => setIsCategoryDrawerOpen(true)}
              />
            )}

            {currentView === 'my_orders' && (
              <MyOrdersView onBackToShopping={() => setCurrentView('storefront')} />
            )}

            {currentView === 'profile' && (
              <CustomerProfileView
                onBackToShopping={() => setCurrentView('storefront')}
                onViewOrders={() => setCurrentView('my_orders')}
              />
            )}

            {currentView === 'wishlist' && (
              <WishlistView
                onBackToShopping={() => setCurrentView('storefront')}
                onViewProduct={product => setSelectedProduct(product)}
              />
            )}
          </main>

          {/* Footer */}
          <Footer />
        </div>
      )}

      {/* Global Modals & Drawers */}
      <CategoryDrawer
        isOpen={isCategoryDrawerOpen}
        onClose={() => setIsCategoryDrawerOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={catName => {
          setSelectedCategory(catName);
          if (currentView !== 'storefront') setCurrentView('storefront');
        }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        onContinueShopping={() => setIsCartOpen(false)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={orderId => {
          setCurrentView('my_orders');
        }}
        onOpenAuth={() => {
          setIsCheckoutOpen(false);
          handleOpenAuth('login', 'CUSTOMER');
        }}
      />

      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onOpenProduct={p => setSelectedProduct(p)}
        onBuyNow={handleBuyNow}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        defaultTab={authDefaultTab}
        presetRole={authPresetRole}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
