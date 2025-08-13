import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Customize from './pages/Customize';
import Ingredients from './pages/Ingredients';
import PaymentSimple from './pages/PaymentSimple';
import PaymentTest from './pages/PaymentTest';
import Payment from './pages/Payment';
import OrderConfirmed from './pages/OrderConfirmed';
import Profile from './pages/Profile';
import Subscriptions from './pages/Subscriptions';
import OrderHistory from './pages/OrderHistory';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import ProductDetail from './pages/ProductDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import AdminPanel from './pages/admin/AdminPanel';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        
        <Route 
          path="/ingredients" 
          element={<Ingredients />}
        />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/customize" 
          element={
            <ProtectedRoute>
              <Customize />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/subscriptions" 
          element={
            <ProtectedRoute>
              <Subscriptions />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/orders" 
          element={
            <ProtectedRoute>
              <OrderHistory />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/payment" 
          element={
            <ProtectedRoute>
              <PaymentSimple />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/order-confirmed/:orderId" 
          element={
            <ProtectedRoute>
              <OrderConfirmed />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/*" 
          element={
            <ProtectedRoute adminOnly>
              <AdminPanel />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </div>
  );
}

export default App;
