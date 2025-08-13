import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import api from '../utils/api';
import { formatPrice, formatDate } from '../utils/helpers';
import { CheckCircle, Package, Calendar, Truck, Download, ArrowRight } from 'lucide-react';

const OrderConfirmed = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);

  useEffect(() => {
    if (!order && orderId) {
      fetchOrder();
    }
  }, [orderId, order]);

  const fetchOrder = async () => {
    try {
      const response = await api.get(`/payment/orders/${orderId}`);
      setOrder(response.data.order);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h1>
          <Link to="/dashboard" className="btn btn-primary">
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
        <p className="text-lg text-gray-600 mb-4">
          Thank you for your order. We're already working on your custom products!
        </p>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 inline-block">
          <p className="text-green-800">
            <strong>Order Number:</strong> {order.orderNumber}
          </p>
        </div>
      </div>

      {/* Order Timeline */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Timeline</h2>
        
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>
          
          <div className="relative flex items-center mb-6">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-100 border-4 border-white shadow">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-6">
              <h3 className="text-lg font-semibold text-gray-900">Order Confirmed</h3>
              <p className="text-gray-600">{formatDate(order.createdAt)}</p>
              <p className="text-sm text-gray-500">Your order has been confirmed and payment received</p>
            </div>
          </div>

          <div className="relative flex items-center mb-6">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 border-4 border-white shadow">
              <Package className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-6">
              <h3 className="text-lg font-semibold text-gray-900">Custom Formulation</h3>
              <p className="text-gray-600">Expected: Within 24 hours</p>
              <p className="text-sm text-gray-500">Our chemists are creating your custom formula</p>
            </div>
          </div>

          <div className="relative flex items-center mb-6">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-yellow-100 border-4 border-white shadow">
              <Package className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-6">
              <h3 className="text-lg font-semibold text-gray-900">Production & Packaging</h3>
              <p className="text-gray-600">Expected: 2-3 business days</p>
              <p className="text-sm text-gray-500">Your products are being manufactured and packaged</p>
            </div>
          </div>

          <div className="relative flex items-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 border-4 border-white shadow">
              <Truck className="h-8 w-8 text-gray-600" />
            </div>
            <div className="ml-6">
              <h3 className="text-lg font-semibold text-gray-900">Shipped & Delivered</h3>
              <p className="text-gray-600">
                Expected: {order.estimatedDelivery ? formatDate(order.estimatedDelivery) : '5-7 business days'}
              </p>
              <p className="text-sm text-gray-500">Your custom products are on their way to you</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Details */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Details</h2>
          
          <div className="space-y-4">
            {order.items?.map((item, index) => (
              <div key={index} className="flex items-center justify-between border-b pb-4">
                <div>
                  <h3 className="font-medium text-gray-900">
                    {item.customProduct?.customName || 'Custom Product'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {item.customProduct?.baseProduct?.name}
                  </p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">{formatPrice(item.totalPrice)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 mt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-900">Total</span>
              <span className="text-lg font-bold text-primary-600">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Shipping Information */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Shipping Information</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700">Shipping Address</h3>
              <div className="mt-1 text-gray-600">
                <p>{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                <p>{order.shippingAddress.address1}</p>
                {order.shippingAddress.address2 && <p>{order.shippingAddress.address2}</p>}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                </p>
                <p>{order.shippingAddress.country}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700">Payment Method</h3>
              <p className="mt-1 text-gray-600 capitalize">
                {order.paymentMethod} - {order.paymentStatus}
              </p>
            </div>

            {order.trackingNumber && (
              <div>
                <h3 className="text-sm font-medium text-gray-700">Tracking Number</h3>
                <p className="mt-1 font-mono text-primary-600">{order.trackingNumber}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="card p-6 mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">What's Next?</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-primary-100 mb-3">
              <Calendar className="h-6 w-6 text-primary-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Set Up Subscription</h3>
            <p className="text-gray-600 text-sm mb-4">
              Never run out of your favorite products with automatic deliveries.
            </p>
            <Link to="/dashboard/subscriptions" className="btn btn-outline text-sm">
              Manage Subscriptions
            </Link>
          </div>

          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-3">
              <Package className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Track Your Order</h3>
            <p className="text-gray-600 text-sm mb-4">
              Get real-time updates on your order status and delivery progress.
            </p>
            <Link to="/dashboard/orders" className="btn btn-outline text-sm">
              View Orders
            </Link>
          </div>

          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-purple-100 mb-3">
              <Package className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Create More Products</h3>
            <p className="text-gray-600 text-sm mb-4">
              Design additional custom products for your beauty routine.
            </p>
            <Link to="/customize" className="btn btn-outline text-sm">
              Customize More
            </Link>
          </div>
        </div>
      </div>

      {/* Contact Support */}
      <div className="bg-gray-50 rounded-lg p-6 mt-8 text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Need Help?</h3>
        <p className="text-gray-600 mb-4">
          Our customer support team is here to help with any questions about your order.
        </p>
        <div className="space-x-4">
          <a
            href="mailto:support@blendandcare.com"
            className="btn btn-outline"
          >
            Email Support
          </a>
          <a
            href="tel:+1-555-0123"
            className="btn btn-primary"
          >
            Call Us
          </a>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmed;
