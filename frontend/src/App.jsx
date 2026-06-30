import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import VendorRegister from './pages/VendorRegister';
import ProtectedRoute from './components/ProtectedRoute';
import ProductDetails from './pages/ProductDetails';
import MyProducts from './pages/MyProducts';
import AddProduct from './pages/AddProduct';
import EditProduct from './pages/EditProduct';
import ProductListing from './pages/ProductListing';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import MyOrders from './pages/MyOrders';
import VendorOrders from './pages/VendorOrders';
import OrderDetails from './pages/OrderDetails';
import Header from './components/Header';
import VendorDashboard from './pages/VendorDashboard';
import VendorAnalytics from './pages/VendorAnalytics';
import VendorInventory from './pages/VendorInventory';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminVendors from './pages/AdminVendors';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';
import AdminReviews from './pages/AdminReviews';
import AdminAnalytics from './pages/AdminAnalytics';
import VendorApply from './pages/VendorApply';
import AdminVendorApplications from './pages/AdminVendorApplications';
import MyRewards from './pages/MyRewards';
import VendorStory from './pages/VendorStory';
import VendorProfileEdit from './pages/VendorProfileEdit';


import { Toaster } from 'react-hot-toast';
import useFestivalMode from './hooks/useFestivalMode';
import { festivalThemes } from './utils/festivalThemes';
import FestivalEffects from './components/FestivalEffects';
import FestivalGreeting from './components/FestivalGreeting';
import TreasureHunt from './components/TreasureHunt';

// Customer dashboard redirects to My Orders (their primary landing page)

function App() {
  const festivalKey = useFestivalMode();
  const theme = festivalThemes[festivalKey] || festivalThemes.default;

  return (
    <div className={`min-h-screen ${theme.colors.bg === 'bg-transparent' ? 'bg-bg-light' : theme.colors.bg} flex flex-col font-sans text-text-dark relative`}>
      <FestivalEffects theme={theme} />
      <FestivalGreeting theme={theme} />
      <TreasureHunt />
      <Toaster position="top-center" toastOptions={{ duration: 3000, style: { background: '#333', color: '#fff' } }} />
      <Header />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<ProductListing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/vendor-register" element={<VendorRegister />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          
          <Route path="/vendor/:id" element={<VendorStory />} />
          
          {/* Customer Routes */}
          <Route path="/customer-dashboard" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <MyOrders />
            </ProtectedRoute>
          } />
          <Route path="/cart" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Cart />
            </ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Checkout />
            </ProtectedRoute>
          } />
          <Route path="/order-success/:id" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <OrderSuccess />
            </ProtectedRoute>
          } />
          <Route path="/my-orders" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <MyOrders />
            </ProtectedRoute>
          } />
          <Route path="/order/:id" element={
            <ProtectedRoute allowedRoles={['customer', 'vendor', 'admin']}>
              <OrderDetails />
            </ProtectedRoute>
          } />

          <Route path="/my-rewards" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <MyRewards />
            </ProtectedRoute>
          } />

          <Route path="/vendor-apply" element={
            <ProtectedRoute allowedRoles={['vendor']} isPendingPage={true}>
              <VendorApply />
            </ProtectedRoute>
          } />

          {/* Vendor Routes */}
          <Route path="/vendor-dashboard" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/vendor-analytics" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorAnalytics />
            </ProtectedRoute>
          } />
          <Route path="/vendor-profile-edit" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorProfileEdit />
            </ProtectedRoute>
          } />
          <Route path="/vendor-inventory" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorInventory />
            </ProtectedRoute>
          } />
          <Route path="/my-products" element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']}>
              <MyProducts />
            </ProtectedRoute>
          } />
          <Route path="/add-product" element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']}>
              <AddProduct />
            </ProtectedRoute>
          } />
          <Route path="/edit-product/:id" element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']}>
              <EditProduct />
            </ProtectedRoute>
          } />
          <Route path="/vendor-orders" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorOrders />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin-dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/applications" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminVendorApplications />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          } />
          <Route path="/admin/vendors" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminVendors />
            </ProtectedRoute>
          } />
          <Route path="/admin/products" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminProducts />
            </ProtectedRoute>
          } />
          <Route path="/admin/orders" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminOrders />
            </ProtectedRoute>
          } />
          <Route path="/admin/reviews" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminReviews />
            </ProtectedRoute>
          } />
          <Route path="/admin/analytics" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminAnalytics />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  );
}

export default App;
