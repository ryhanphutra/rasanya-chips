import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ProtectedRoute } from './layouts/ProtectedRoute';
import { MarketplaceLayout } from './layouts/MarketplaceLayout';

// User Marketplace Pages
import { HomePage } from './pages/store/HomePage';
import { StoreProductsPage } from './pages/store/StoreProductsPage';
import { ProductDetailPage } from './pages/store/ProductDetailPage';
import { CartPage } from './pages/store/CartPage';
import { CheckoutPage } from './pages/store/CheckoutPage';
import { MyOrdersPage } from './pages/store/MyOrdersPage';
import { UserProfilePage } from './pages/store/UserProfilePage';
import { RegisterPage } from './pages/store/RegisterPage';
import { LoginPage } from './pages/LoginPage';

// Lazy-loaded Admin Pages (memisahkan Recharts dari bundle toko utama)
const DashboardLayout = lazy(() =>
  import('./layouts/DashboardLayout').then((m) => ({ default: m.DashboardLayout }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);
const StockPage = lazy(() =>
  import('./pages/StockPage').then((m) => ({ default: m.StockPage }))
);
const PosPage = lazy(() =>
  import('./pages/PosPage').then((m) => ({ default: m.PosPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const UsersPage = lazy(() =>
  import('./pages/UsersPage').then((m) => ({ default: m.UsersPage }))
);
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);

const PageFallback = () => (
  <div style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', fontWeight: 600 }}>
    Memuat halaman...
  </div>
);

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                {/* Marketplace Public & Buyer Routes */}
                <Route path="/" element={<MarketplaceLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="products" element={<StoreProductsPage defaultMode="products" />} />
                  <Route path="products/:id" element={<ProductDetailPage />} />
                  <Route path="categories" element={<StoreProductsPage defaultMode="categories" />} />
                  <Route path="login" element={<LoginPage mode="user" />} />
                  <Route path="register" element={<RegisterPage />} />

                  <Route
                    path="cart"
                    element={
                      <ProtectedRoute>
                        <CartPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="checkout"
                    element={
                      <ProtectedRoute>
                        <CheckoutPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="orders"
                    element={
                      <ProtectedRoute>
                        <MyOrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="profile"
                    element={
                      <ProtectedRoute>
                        <UserProfilePage />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                {/* Admin Login Portal */}
                <Route path="/admin/login" element={<LoginPage mode="admin" />} />

                {/* Protected Admin Area */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="products" element={<ProductsPage key="list" />} />
                  <Route path="products/new" element={<ProductsPage key="create" openCreateOnMount />} />
                  <Route path="categories" element={<CategoriesPage />} />
                  <Route path="stock" element={<StockPage />} />
                  <Route path="pos" element={<PosPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route path="users" element={<UsersPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                </Route>

                {/* Legacy Admin Shortcut Redirects */}
                <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
