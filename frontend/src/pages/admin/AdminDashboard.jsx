import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { formatPrice, formatDate } from '../../utils/helpers';
import { 
  Users, 
  ShoppingBag, 
  Package, 
  DollarSign,
  TrendingUp,
  Calendar,
  ChevronDown,
  CheckCircle,
  AlertCircle,
  Clock,
  CreditCard,
  Filter,
  RefreshCw,
  Search,
  MoreVertical,
  Eye,
  Edit,
  Bell,
  X
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
    activeSubscriptions: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Filter states
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dropdown states
  const [showOrderActions, setShowOrderActions] = useState({});
  const [showPaymentActions, setShowPaymentActions] = useState({});
  const [showQuickActionsMenu, setShowQuickActionsMenu] = useState(false);
  
  // Notification state
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    fetchFilteredOrders();
  }, [orderStatusFilter, paymentStatusFilter, searchTerm]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const fetchDashboardData = async () => {
    try {
      setRefreshing(true);
      const [statsResponse, paymentsResponse] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/orders?paymentStatus=pending&limit=10')
      ]);
      
      setStats(statsResponse.data.stats);
      setRecentOrders(statsResponse.data.recentOrders);
      setPendingPayments(paymentsResponse.data.orders || []);
    } catch (error) {
      console.error('Error fetching admin dashboard data:', error);
      showNotification('Failed to fetch dashboard data', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchFilteredOrders = async () => {
    try {
      const params = new URLSearchParams();
      if (orderStatusFilter !== 'all') params.append('status', orderStatusFilter);
      if (paymentStatusFilter !== 'all') params.append('paymentStatus', paymentStatusFilter);
      if (searchTerm) params.append('search', searchTerm);
      params.append('limit', '10');

      const response = await api.get(`/admin/orders?${params.toString()}`);
      setRecentOrders(response.data.orders || response.data);
    } catch (error) {
      console.error('Error fetching filtered orders:', error);
      showNotification('Failed to fetch orders', 'error');
    }
  };

  const handleOrderAction = async (orderId, action, value) => {
    try {
      let endpoint = '';
      let payload = {};

      switch (action) {
        case 'updateStatus':
          endpoint = `/admin/orders/${orderId}/status`;
          payload = { status: value };
          break;
        case 'updatePaymentStatus':
          endpoint = `/admin/orders/${orderId}/payment`;
          payload = { paymentStatus: value };
          break;
        case 'addTracking':
          endpoint = `/admin/orders/${orderId}/shipment`;
          payload = { trackingNumber: value, shipmentStatus: 'shipped' };
          break;
        default:
          return;
      }

      await api.put(endpoint, payload);
      fetchDashboardData();
      setShowOrderActions({});
      showNotification('Order updated successfully');
    } catch (error) {
      console.error('Error updating order:', error);
      showNotification('Failed to update order', 'error');
    }
  };

  const confirmPayment = async (orderId) => {
    try {
      await api.put(`/admin/orders/${orderId}/payment`, { 
        paymentStatus: 'paid' 
      });
      await api.put(`/admin/orders/${orderId}/status`, { 
        status: 'confirmed' 
      });
      fetchDashboardData();
      setShowPaymentActions({});
      showNotification('Payment confirmed successfully');
    } catch (error) {
      console.error('Error confirming payment:', error);
      showNotification('Failed to confirm payment', 'error');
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

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'paid': return 'text-green-600 bg-green-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'refunded': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const OrderActionDropdown = ({ order }) => {
    const isOpen = showOrderActions[order.id];
    
    return (
      <div className="relative">
        <button
          onClick={() => setShowOrderActions(prev => ({
            ...prev,
            [order.id]: !prev[order.id]
          }))}
          className="p-1 rounded-full hover:bg-gray-100"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
        
        {isOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50 border">
            <div className="py-1">
              <div className="px-4 py-2 text-sm font-medium text-gray-700 border-b">
                Quick Actions
              </div>
              
              <button
                onClick={() => navigate(`/admin/orders`)}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
              >
                <Eye className="h-4 w-4 mr-2" />
                View Details
              </button>
              
              <div className="px-4 py-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Order Status</label>
                <select
                  value={order.status}
                  onChange={(e) => handleOrderAction(order.id, 'updateStatus', e.target.value)}
                  className="w-full text-xs border rounded px-2 py-1"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              
              {order.paymentStatus === 'pending' && (
                <button
                  onClick={() => confirmPayment(order.id)}
                  className="w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50 flex items-center"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirm Payment
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const PaymentStatusBadge = ({ order }) => {
    const isOverdue = order.paymentStatus === 'pending' && 
      new Date(order.createdAt) < new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    return (
      <div className="flex items-center space-x-2">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(order.paymentStatus)}`}>
          {order.paymentStatus === 'pending' && <Clock className="h-3 w-3 mr-1" />}
          {order.paymentStatus === 'paid' && <CheckCircle className="h-3 w-3 mr-1" />}
          {order.paymentStatus === 'failed' && <AlertCircle className="h-3 w-3 mr-1" />}
          {order.paymentStatus}
        </span>
        {isOverdue && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-red-600 bg-red-100">
            Overdue
          </span>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center p-4 rounded-md shadow-lg ${
          notification.type === 'success' 
            ? 'bg-green-100 text-green-800 border-green-200' 
            : 'bg-red-100 text-red-800 border-red-200'
        } border`}>
          <div className="flex items-center">
            {notification.type === 'success' ? (
              <CheckCircle className="h-5 w-5 mr-2" />
            ) : (
              <AlertCircle className="h-5 w-5 mr-2" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="ml-4 p-1 hover:bg-opacity-20 hover:bg-gray-600 rounded"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header with Actions */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Overview of your Blend and Care platform performance and key metrics.
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => fetchDashboardData()}
            disabled={refreshing}
            className="btn btn-outline flex items-center"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <div className="relative">
            <button
              onClick={() => setShowQuickActionsMenu(!showQuickActionsMenu)}
              className="btn btn-primary flex items-center"
            >
              Quick Actions
              <ChevronDown className="h-4 w-4 ml-2" />
            </button>
            
            {showQuickActionsMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg z-50 border">
                <div className="py-1">
                  <button
                    onClick={() => navigate('/admin/products')}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    <Package className="h-4 w-4 mr-2" />
                    Manage Products
                  </button>
                  <button
                    onClick={() => navigate('/admin/users')}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Manage Users
                  </button>
                  <button
                    onClick={() => navigate('/admin/orders')}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    View All Orders
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
              <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <ShoppingBag className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Orders</h3>
              <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100">
              <Package className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Custom Products</h3>
              <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100">
              <DollarSign className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
              <p className="text-2xl font-bold text-gray-900">{formatPrice(stats.totalRevenue)}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-pink-100">
              <Calendar className="h-6 w-6 text-pink-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Active Subscriptions</h3>
              <p className="text-2xl font-bold text-gray-900">{stats.activeSubscriptions}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Confirmation Section */}
      {pendingPayments.length > 0 && (
        <div className="card p-6 mb-8 border-l-4 border-yellow-400">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <AlertCircle className="h-6 w-6 text-yellow-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Pending Payment Confirmations</h2>
            </div>
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              {pendingPayments.length} pending
            </span>
          </div>
          
          <div className="space-y-3">
            {pendingPayments.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <CreditCard className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="font-medium text-gray-900">Order #{order.orderNumber}</p>
                    <p className="text-sm text-gray-600">
                      {order.user ? `${order.user.firstName} ${order.user.lastName}` : 'Unknown User'} - {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => confirmPayment(order.id)}
                    className="btn btn-sm btn-success flex items-center"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Confirm Payment
                  </button>
                  <OrderActionDropdown order={order} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders with Filters */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
            <button 
              onClick={() => navigate('/admin/orders')}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </button>
          </div>

          {/* Filters */}
          <div className="mb-4 space-y-3">
            <div className="flex items-center space-x-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="text-sm border rounded px-3 py-2"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
              </select>
              
              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
                className="text-sm border rounded px-3 py-2"
              >
                <option value="all">All Payment</option>
                <option value="pending">Payment Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:border-primary-500 transition-colors">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                    <p className="text-sm text-gray-600">
                      {order.user ? `${order.user.firstName} ${order.user.lastName}` : 'Unknown User'}
                    </p>
                    <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                  </div>
                </div>
                <div className="text-right flex items-center space-x-3">
                  <div>
                    <p className="font-semibold text-gray-900">{formatPrice(order.totalAmount)}</p>
                    <div className="flex flex-col space-y-1">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      <PaymentStatusBadge order={order} />
                    </div>
                  </div>
                  <OrderActionDropdown order={order} />
                </div>
              </div>
            ))}
          </div>

          {recentOrders.length === 0 && (
            <div className="text-center py-8">
              <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No orders found</p>
            </div>
          )}
        </div>

        {/* Enhanced Quick Actions */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
          
          <div className="space-y-4">
            <button 
              onClick={() => navigate('/admin/products')}
              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Package className="h-8 w-8 text-primary-600 mr-3 group-hover:scale-110 transition-transform" />
                  <div>
                    <h3 className="font-medium text-gray-900">Add New Product</h3>
                    <p className="text-sm text-gray-600">Create a new base product for customization</p>
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400 group-hover:text-primary-600 rotate-[-90deg]" />
              </div>
            </button>

            <button 
              onClick={() => navigate('/admin/users')}
              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-primary-600 mr-3 group-hover:scale-110 transition-transform" />
                  <div>
                    <h3 className="font-medium text-gray-900">Manage Users</h3>
                    <p className="text-sm text-gray-600">View and manage user accounts</p>
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400 group-hover:text-primary-600 rotate-[-90deg]" />
              </div>
            </button>

            <button 
              onClick={() => navigate('/admin/orders')}
              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <ShoppingBag className="h-8 w-8 text-primary-600 mr-3 group-hover:scale-110 transition-transform" />
                  <div>
                    <h3 className="font-medium text-gray-900">Process Orders</h3>
                    <p className="text-sm text-gray-600">Update order statuses and tracking</p>
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400 group-hover:text-primary-600 rotate-[-90deg]" />
              </div>
            </button>

            <button 
              onClick={() => navigate('/admin/ingredients')}
              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-primary-600 mr-3 group-hover:scale-110 transition-transform" />
                  <div>
                    <h3 className="font-medium text-gray-900">Manage Ingredients</h3>
                    <p className="text-sm text-gray-600">Add and update product ingredients</p>
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400 group-hover:text-primary-600 rotate-[-90deg]" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Performance Metrics */}
      <div className="card p-6 mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Performance Overview</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              ${Math.round((stats.totalRevenue / stats.totalOrders) || 0)}
            </div>
            <p className="text-sm text-gray-600">Average Order Value</p>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {stats.totalUsers > 0 ? Math.round((stats.totalOrders / stats.totalUsers) * 100) / 100 : 0}
            </div>
            <p className="text-sm text-gray-600">Orders per Customer</p>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {stats.totalOrders > 0 ? Math.round((stats.activeSubscriptions / stats.totalOrders) * 100) : 0}%
            </div>
            <p className="text-sm text-gray-600">Subscription Rate</p>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg">
            <div className="text-3xl font-bold text-yellow-600 mb-2">
              {pendingPayments.length}
            </div>
            <p className="text-sm text-gray-600">Pending Payments</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
