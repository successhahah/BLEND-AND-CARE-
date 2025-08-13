import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { formatDate } from '../utils/helpers';

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const response = await api.get('/subscriptions');
      setSubscriptions(response.data);
    } catch (err) {
      setError('Failed to fetch subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const cancelSubscription = async (subscriptionId) => {
    if (!window.confirm('Are you sure you want to cancel this subscription?')) {
      return;
    }

    try {
      await api.put(`/subscriptions/${subscriptionId}/cancel`);
      setMessage('Subscription cancelled successfully');
      fetchSubscriptions();
    } catch (err) {
      setError('Failed to cancel subscription');
    }
  };

  const reactivateSubscription = async (subscriptionId) => {
    try {
      await api.put(`/subscriptions/${subscriptionId}/reactivate`);
      setMessage('Subscription reactivated successfully');
      fetchSubscriptions();
    } catch (err) {
      setError('Failed to reactivate subscription');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      paused: 'bg-yellow-100 text-yellow-800',
      expired: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getFrequencyText = (frequency) => {
    const frequencies = {
      weekly: 'Every Week',
      biweekly: 'Every 2 Weeks',
      monthly: 'Every Month',
      quarterly: 'Every 3 Months'
    };
    return frequencies[frequency] || frequency;
  };

  if (loading) return <div className="flex justify-center items-center h-64">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Subscriptions</h1>

        {message && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {subscriptions.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <h2 className="text-xl font-semibold text-gray-600 mb-4">No Subscriptions Found</h2>
            <p className="text-gray-500 mb-6">You don't have any active subscriptions yet.</p>
            <button
              onClick={() => window.location.href = '/customize'}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
            >
              Create Your First Custom Product
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {subscriptions.map((subscription) => (
              <div key={subscription.id} className="bg-white rounded-lg shadow overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {subscription.CustomProduct?.name || 'Custom Product'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Subscription #{subscription.id}
                      </p>
                    </div>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(subscription.status)}`}>
                      {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Frequency:</span>
                      <span className="text-sm font-medium">{getFrequencyText(subscription.frequency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Price:</span>
                      <span className="text-sm font-medium">${subscription.price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Started:</span>
                      <span className="text-sm font-medium">{formatDate(subscription.startDate)}</span>
                    </div>
                    {subscription.nextDelivery && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Next Delivery:</span>
                        <span className="text-sm font-medium">{formatDate(subscription.nextDelivery)}</span>
                      </div>
                    )}
                    {subscription.endDate && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">End Date:</span>
                        <span className="text-sm font-medium">{formatDate(subscription.endDate)}</span>
                      </div>
                    )}
                  </div>

                  {subscription.CustomProduct && (
                    <div className="mb-6">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Product Details:</h4>
                      <div className="bg-gray-50 rounded p-3">
                        <p className="text-sm text-gray-600 mb-2">
                          <strong>Base Product:</strong> {subscription.CustomProduct.Product?.name}
                        </p>
                        <p className="text-sm text-gray-600 mb-2">
                          <strong>Category:</strong> {subscription.CustomProduct.Product?.category}
                        </p>
                        {subscription.CustomProduct.selectedIngredients && (
                          <div>
                            <p className="text-sm text-gray-600 mb-1"><strong>Custom Ingredients:</strong></p>
                            <div className="flex flex-wrap gap-1">
                              {subscription.CustomProduct.selectedIngredients.map((ingredient, index) => (
                                <span
                                  key={index}
                                  className="inline-flex px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded"
                                >
                                  {ingredient.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {subscription.status === 'active' ? (
                      <button
                        onClick={() => cancelSubscription(subscription.id)}
                        className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 text-sm"
                      >
                        Cancel Subscription
                      </button>
                    ) : subscription.status === 'cancelled' && !subscription.endDate ? (
                      <button
                        onClick={() => reactivateSubscription(subscription.id)}
                        className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 text-sm"
                      >
                        Reactivate
                      </button>
                    ) : null}
                    
                    <button
                      onClick={() => window.location.href = `/customize?edit=${subscription.customProductId}`}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm"
                    >
                      Modify Product
                    </button>
                  </div>
                </div>

                {/* Payment History */}
                <div className="bg-gray-50 px-6 py-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Recent Payments</h4>
                  {subscription.paymentHistory && subscription.paymentHistory.length > 0 ? (
                    <div className="space-y-1">
                      {subscription.paymentHistory.slice(0, 3).map((payment, index) => (
                        <div key={index} className="flex justify-between text-xs text-gray-600">
                          <span>{formatDate(payment.date)}</span>
                          <span>${payment.amount}</span>
                          <span className={`font-medium ${payment.status === 'completed' ? 'text-green-600' : 'text-red-600'}`}>
                            {payment.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">No payment history available</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Subscriptions;
