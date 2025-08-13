import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { formatDate } from '../utils/helpers';
import { 
  Package, 
  ShoppingBag, 
  Calendar, 
  User, 
  Settings,
  Plus,
  Clock,
  Truck,
  CheckCircle,
  CreditCard,
  Archive
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    customProducts: 0,
    orders: 0,
    subscriptions: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [ordersRes, subsRes, productsRes] = await Promise.all([
        api.get('/payment/orders'),
        api.get('/subscriptions/my-subscriptions'),
        api.get('/custom-products/my-products')
      ]);

      setRecentOrders(ordersRes.data.orders.slice(0, 5));
      setSubscriptions(subsRes.data.subscriptions);
      
      setStats({
        customProducts: productsRes.data.total,
        orders: ordersRes.data.total,
        subscriptions: subsRes.data.total
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'confirmed': return 'text-blue-600 bg-blue-100';
      case 'processing': return 'text-purple-600 bg-purple-100';
      case 'shipped': return 'text-orange-600 bg-orange-100';
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'confirmed': return <CheckCircle className="h-4 w-4" />;
      case 'processing': return <Package className="h-4 w-4" />;
      case 'shipped': return <Truck className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user.firstName}!
        </h1>
        <p className="text-gray-600 mt-2">
          Manage your custom products, orders, and subscriptions from your dashboard.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-primary-100">
              <Package className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Custom Products</h3>
              <p className="text-2xl font-bold text-primary-600">{stats.customProducts}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <ShoppingBag className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Total Orders</h3>
              <p className="text-2xl font-bold text-green-600">{stats.orders}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Active Subscriptions</h3>
              <p className="text-2xl font-bold text-purple-600">{stats.subscriptions}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link
          to="/customize"
          className="card p-4 hover:shadow-lg transition-shadow text-center group"
        >
          <Plus className="h-8 w-8 text-primary-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-gray-900">Create Product</h3>
          <p className="text-sm text-gray-600">Design a new custom product</p>
        </Link>

        <Link
          to="/ingredients"
          className="card p-4 hover:shadow-lg transition-shadow text-center group"
        >
          <Package className="h-8 w-8 text-green-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-gray-900">Browse Ingredients</h3>
          <p className="text-sm text-gray-600">Discover new ingredients</p>
        </Link>

        <Link
          to="/profile"
          className="card p-4 hover:shadow-lg transition-shadow text-center group"
        >
          <User className="h-8 w-8 text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-gray-900">Profile</h3>
          <p className="text-sm text-gray-600">Update your preferences</p>
        </Link>

        <Link
          to="/subscriptions"
          className="card p-4 hover:shadow-lg transition-shadow text-center group"
        >
          <Calendar className="h-8 w-8 text-purple-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-gray-900">Subscriptions</h3>
          <p className="text-sm text-gray-600">Manage your deliveries</p>
        </Link>
      </div>

      {/* Additional Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link
          to="/orders"
          className="card p-4 hover:shadow-lg transition-shadow text-center group"
        >
          <Archive className="h-8 w-8 text-orange-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-gray-900">Order History</h3>
          <p className="text-sm text-gray-600">View past orders & tracking</p>
        </Link>

        <Link
          to="/payment"
          className="card p-4 hover:shadow-lg transition-shadow text-center group"
        >
          <CreditCard className="h-8 w-8 text-indigo-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-gray-900">Make Payment</h3>
          <p className="text-sm text-gray-600">Complete pending payments</p>
        </Link>

        <Link
          to="/customize"
          className="card p-4 hover:shadow-lg transition-shadow text-center group"
        >
          <Settings className="h-8 w-8 text-gray-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-gray-900">Customize More</h3>
          <p className="text-sm text-gray-600">Create another product</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
            <Link 
              to="/orders"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          
          {recentOrders.length > 0 ? (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="border-l-4 border-primary-500 pl-4 py-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                      <p className="text-sm text-gray-600">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatPrice(order.totalAmount)}</p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1 capitalize">{order.status}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No orders yet</p>
              <Link 
                to="/customize" 
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                Create your first custom product
              </Link>
            </div>
          )}
        </div>

        {/* Active Subscriptions */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Active Subscriptions</h2>
            <Link 
              to="/dashboard/subscriptions"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          
          {subscriptions.filter(sub => sub.status === 'active').length > 0 ? (
            <div className="space-y-4">
              {subscriptions.filter(sub => sub.status === 'active').slice(0, 3).map((subscription) => (
                <div key={subscription.id} className="border-l-4 border-green-500 pl-4 py-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {subscription.customProduct?.customName}
                      </p>
                      <p className="text-sm text-gray-600">
                        Every {subscription.frequency.replace('-', ' ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatPrice(subscription.totalPrice)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Next: {formatDate(subscription.nextDelivery)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No active subscriptions</p>
              <p className="text-sm text-gray-500 mt-2">
                Subscribe to your favorite products for regular deliveries
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
