import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { formatPrice } from '../utils/helpers';
import { CreditCard, Truck, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const PaymentSimple = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [orderData, setOrderData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [processing, setProcessing] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    firstName: '',
    lastName: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US'
  });

  useEffect(() => {
    // Get data from navigation state (custom product) or localStorage (cart)
    if (location.state?.orderData) {
      setOrderData(location.state.orderData);
    } else {
      // Check for cart data
      const checkoutCart = localStorage.getItem('checkoutCart');
      const cartData = localStorage.getItem('cart');
      
      if (checkoutCart) {
        const cart = JSON.parse(checkoutCart);
        const total = cart.reduce((sum, item) => sum + (item.basePrice * item.quantity), 0);
        setOrderData({
          type: 'cart',
          items: cart,
          total,
          customName: 'Cart Items'
        });
        localStorage.removeItem('checkoutCart');
      } else if (cartData) {
        const cart = JSON.parse(cartData);
        if (cart.length > 0) {
          const total = cart.reduce((sum, item) => sum + (item.basePrice * item.quantity), 0);
          setOrderData({
            type: 'cart',
            items: cart,
            total,
            customName: 'Cart Items'
          });
        } else {
          toast.error('No items to checkout');
          navigate('/shop');
        }
      } else {
        toast.error('No items to checkout');
        navigate('/shop');
      }
    }
  }, [location.state, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);

    try {
      if (paymentMethod === 'cod') {
        // Handle Cash on Delivery order
        const orderResponse = await api.post('/payment/create-cod-order', {
          shippingAddress,
          billingAddress: shippingAddress, // Use same as shipping for simplicity
          orderItems: orderData.items,
          paymentMethod: 'cod',
          totalAmount: orderData.totalAmount || orderData.total
        });

        toast.success('Order placed successfully! Pay when you receive your items.');
        navigate(`/order-confirmed/${orderResponse.data.order.id}`, { 
          state: { order: orderResponse.data.order } 
        });
      } else {
        toast.error('Credit card payment not implemented yet');
      }
    } catch (error) {
      console.error('Order processing error:', error);
      toast.error(error.response?.data?.message || 'Order processing failed');
    } finally {
      setProcessing(false);
    }
  };

  if (!orderData) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">No Order Data</h1>
          <p className="text-gray-600 mb-4">No items found for checkout.</p>
          <button 
            onClick={() => navigate('/shop')}
            className="btn btn-primary"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
        <p className="text-gray-600">Complete your order with Cash on Delivery</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Payment Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Shipping Address */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.firstName}
                    onChange={(e) => setShippingAddress({...shippingAddress, firstName: e.target.value})}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.lastName}
                    onChange={(e) => setShippingAddress({...shippingAddress, lastName: e.target.value})}
                    className="input"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.address1}
                    onChange={(e) => setShippingAddress({...shippingAddress, address1: e.target.value})}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.zipCode}
                    onChange={(e) => setShippingAddress({...shippingAddress, zipCode: e.target.value})}
                    className="input"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
              
              <div className="space-y-3">
                {/* Cash on Delivery Option */}
                <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 border-green-200 bg-green-50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                  />
                  <div className="ml-3 flex items-center">
                    <Truck className="h-5 w-5 text-green-600 mr-2" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Cash on Delivery (COD)</p>
                      <p className="text-sm text-gray-600">Pay when your order is delivered</p>
                    </div>
                  </div>
                  <div className="ml-auto">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      No extra fees
                    </span>
                  </div>
                </label>

                {/* Credit Card Option (Disabled for now) */}
                <label className="flex items-center p-4 border rounded-lg cursor-not-allowed opacity-50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    disabled
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <div className="ml-3 flex items-center">
                    <CreditCard className="h-5 w-5 text-blue-600 mr-2" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Credit Card</p>
                      <p className="text-sm text-gray-600">Coming soon</p>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* COD Information */}
            <div className="card p-6 bg-green-50 border-green-200">
              <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                <DollarSign className="h-5 w-5 mr-2" />
                Cash on Delivery Details
              </h3>
              
              <div className="space-y-3 text-sm text-green-700">
                <div className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Pay the exact amount in cash when your order is delivered</p>
                </div>
                <div className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Our delivery partner will collect payment and provide a receipt</p>
                </div>
                <div className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Delivery typically takes 3-5 business days</p>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-green-100 rounded-md">
                <p className="text-sm font-medium text-green-800">
                  💡 Total Amount: {formatPrice(orderData.totalAmount || orderData.total)}
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={processing}
              className="btn btn-primary w-full py-3 text-lg font-semibold disabled:opacity-50"
            >
              {processing ? 'Processing...' : `Place COD Order - ${formatPrice(orderData.totalAmount || orderData.total)}`}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="card p-6 h-fit">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
          
          <div className="space-y-4">
            {orderData.items?.map((item, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl">
                  🧴
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{item.name}</h4>
                  <p className="text-sm text-gray-600">Qty: {item.quantity || 1}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    ${((item.basePrice || item.price || item.totalPrice) * (item.quantity || 1)).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t mt-6 pt-6">
            <div className="flex justify-between text-lg font-semibold">
              <span>Total</span>
              <span className="text-green-600">${(orderData.total || orderData.totalAmount).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSimple;
