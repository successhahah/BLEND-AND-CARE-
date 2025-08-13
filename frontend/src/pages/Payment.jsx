import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { formatPrice } from '../utils/helpers';
import { CreditCard, Lock, ShoppingBag, Truck, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_stripe_publishable_key');

const CheckoutForm = ({ orderData, onSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const stripe = useStripe();
  const elements = useElements();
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
  const [billingAddress, setBillingAddress] = useState({
    firstName: '',
    lastName: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US'
  });
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    // Pre-fill with user data
    if (user) {
      setShippingAddress(prev => ({
        ...prev,
        firstName: user.firstName || '',
        lastName: user.lastName || ''
      }));
      setBillingAddress(prev => ({
        ...prev,
        firstName: user.firstName || '',
        lastName: user.lastName || ''
      }));
    }
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);

    try {
      if (paymentMethod === 'cod') {
        // Handle Cash on Delivery order
        const orderResponse = await api.post('/payment/create-cod-order', {
          shippingAddress: sameAsShipping ? shippingAddress : billingAddress,
          billingAddress,
          orderItems: orderData.items,
          paymentMethod: 'cod',
          totalAmount: orderData.totalAmount || orderData.total
        });

        toast.success('Order placed successfully! Pay when you receive your items.');
        onSuccess(orderResponse.data.order);
      } else {
        // Handle Credit Card payment with Stripe
        if (!stripe || !elements) {
          toast.error('Payment system not ready. Please try again.');
          return;
        }

        // Create payment intent
        const { data } = await api.post('/payment/create-intent', {
          amount: orderData.totalAmount || orderData.total,
          currency: 'usd',
          orderItems: orderData.items
        });

        // Confirm payment
        const result = await stripe.confirmCardPayment(data.clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: {
              name: `${billingAddress.firstName} ${billingAddress.lastName}`,
              email: user.email,
              address: {
                line1: billingAddress.address1,
                line2: billingAddress.address2,
                city: billingAddress.city,
                state: billingAddress.state,
                postal_code: billingAddress.zipCode,
                country: billingAddress.country
              }
            }
          }
        });

        if (result.error) {
          toast.error(result.error.message);
        } else {
          // Create order in backend
          const orderResponse = await api.post('/payment/create-order', {
            paymentIntentId: result.paymentIntent.id,
            shippingAddress: sameAsShipping ? shippingAddress : billingAddress,
            billingAddress,
            orderItems: orderData.items
          });

          toast.success('Payment successful! Order created.');
          onSuccess(orderResponse.data.order);
        }
      }
    } catch (error) {
      console.error('Order processing error:', error);
      toast.error(error.response?.data?.message || 'Order processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
    },
  };

  return (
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
              Address Line 1
            </label>
            <input
              type="text"
              value={shippingAddress.address1}
              onChange={(e) => setShippingAddress({...shippingAddress, address1: e.target.value})}
              className="input"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address Line 2 (Optional)
            </label>
            <input
              type="text"
              value={shippingAddress.address2}
              onChange={(e) => setShippingAddress({...shippingAddress, address2: e.target.value})}
              className="input"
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
              State
            </label>
            <input
              type="text"
              value={shippingAddress.state}
              onChange={(e) => setShippingAddress({...shippingAddress, state: e.target.value})}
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Country
            </label>
            <select
              value={shippingAddress.country}
              onChange={(e) => setShippingAddress({...shippingAddress, country: e.target.value})}
              className="input"
            >
              <option value="US">United States</option>
              <option value="CA">Canada</option>
            </select>
          </div>
        </div>
      </div>

      {/* Billing Address */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Billing Address</h3>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={sameAsShipping}
              onChange={(e) => {
                setSameAsShipping(e.target.checked);
                if (e.target.checked) {
                  setBillingAddress(shippingAddress);
                }
              }}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="ml-2 text-sm text-gray-700">Same as shipping</span>
          </label>
        </div>

        {!sameAsShipping && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                value={billingAddress.firstName}
                onChange={(e) => setBillingAddress({...billingAddress, firstName: e.target.value})}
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
                value={billingAddress.lastName}
                onChange={(e) => setBillingAddress({...billingAddress, lastName: e.target.value})}
                className="input"
                required
              />
            </div>
            {/* Add more billing address fields similar to shipping */}
          </div>
        )}
      </div>

      {/* Payment Method Selection */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
        
        <div className="space-y-3">
          {/* Cash on Delivery Option */}
          <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="paymentMethod"
              value="cod"
              checked={paymentMethod === 'cod'}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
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

          {/* Credit Card Option */}
          <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="paymentMethod"
              value="card"
              checked={paymentMethod === 'card'}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
            />
            <div className="ml-3 flex items-center">
              <CreditCard className="h-5 w-5 text-blue-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-gray-900">Credit Card</p>
                <p className="text-sm text-gray-600">Pay securely with your credit/debit card</p>
              </div>
            </div>
            <div className="ml-auto">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Instant
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Payment Information - Only show for credit card */}
      {paymentMethod === 'card' && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <CreditCard className="h-5 w-5 mr-2" />
            Payment Information
          </h3>
          
          <div className="p-4 border rounded-lg">
            <CardElement options={cardElementOptions} />
          </div>
          
          <div className="mt-4 flex items-center text-sm text-gray-600">
            <Lock className="h-4 w-4 mr-2" />
            Your payment information is secure and encrypted
          </div>
        </div>
      )}

      {/* COD Information */}
      {paymentMethod === 'cod' && (
        <div className="card p-6 bg-green-50 border-green-200">
          <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
            <DollarSign className="h-5 w-5 mr-2" />
            Cash on Delivery Details
          </h3>
          
          <div className="space-y-3 text-sm text-green-700">
            <div className="flex items-start">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <p>Pay the exact amount in cash when your order is delivered to your doorstep</p>
            </div>
            <div className="flex items-start">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <p>Our delivery partner will collect the payment and provide you with a receipt</p>
            </div>
            <div className="flex items-start">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <p>Please keep the exact change ready for a smooth delivery experience</p>
            </div>
            <div className="flex items-start">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <p>Delivery typically takes 3-5 business days within city limits</p>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-green-100 rounded-md">
            <p className="text-sm font-medium text-green-800">
              💡 Tip: Have the exact amount ready - ₹{((orderData.totalAmount || orderData.total) * 82).toFixed(0)} (₹{formatPrice(orderData.totalAmount || orderData.total)} USD)
            </p>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={(!stripe && paymentMethod === 'card') || processing}
        className="btn btn-primary w-full py-3 text-lg font-semibold disabled:opacity-50"
      >
        {processing ? 'Processing...' : 
         paymentMethod === 'cod' ? 
         `Place COD Order - ${formatPrice(orderData.totalAmount || orderData.total)}` : 
         `Pay ${formatPrice(orderData.totalAmount || orderData.total)}`
        }
      </button>
    </form>
  );
};

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderData, setOrderData] = useState(null);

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
        localStorage.removeItem('checkoutCart'); // Clear checkout cart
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

  const handlePaymentSuccess = (order) => {
    navigate(`/order-confirmed/${order.id}`, { state: { order } });
  };

  if (!orderData) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
        <p className="text-gray-600">Complete your order and start enjoying your custom products</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Payment Form */}
        <div className="lg:col-span-2">
          <Elements stripe={stripePromise}>
            <CheckoutForm orderData={orderData} onSuccess={handlePaymentSuccess} />
          </Elements>
        </div>

        {/* Order Summary */}
        <div className="card p-6 h-fit">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
          
          <div className="space-y-4">
            {orderData.type === 'cart' ? (
              orderData.items.map((item, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl">
                    {item.type === 'shampoo' && '🧴'}
                    {item.type === 'conditioner' && '🧴'}
                    {item.type === 'facewash' && '🧼'}
                    {item.type === 'moisturizer' && '🧴'}
                    {item.type === 'handwash' && '🧼'}
                    {item.type === 'bodywash' && '🛁'}
                    {item.type === 'serum' && '💧'}
                    {item.type === 'mask' && '😷'}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-600">Qty: {item.quantity} • {item.size}ml</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">${(item.basePrice * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))
            ) : (
              orderData.items.map((item, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <ShoppingBag className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.name || item.customName}</h4>
                    <p className="text-sm text-gray-600">Qty: {item.quantity || 1}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">${((item.price || item.totalPrice) * (item.quantity || 1)).toFixed(2)}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t mt-6 pt-6">
            <div className="flex justify-between text-lg font-semibold">
              <span>Total</span>
              <span className="text-blue-600">${(orderData.total || orderData.totalAmount).toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-2">✨ What's included:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              {orderData.type === 'cart' ? (
                <>
                  <li>• Premium base products</li>
                  <li>• High-quality ingredients</li>
                  <li>• Free shipping over $50</li>
                  <li>• 30-day satisfaction guarantee</li>
                </>
              ) : (
                <>
                  <li>• Custom formulated products</li>
                  <li>• Premium ingredients</li>
                  <li>• Free shipping</li>
                  <li>• 30-day satisfaction guarantee</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
