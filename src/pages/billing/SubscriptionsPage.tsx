import React, { useState, useEffect } from 'react';
import { Plus, Search, CreditCard, Calendar, DollarSign, AlertCircle, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Subscription {
  id: string;
  organizationId: string;
  planType: 'basic' | 'premium' | 'enterprise';
  status: 'active' | 'cancelled' | 'suspended' | 'expired';
  startDate: string;
  endDate: string;
  monthlyPrice: number;
  features: string[];
  maxUsers: number;
  currentUsers: number;
  autoRenew: boolean;
  createdAt: string;
  updatedAt: string;
}

export const SubscriptionsPage: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPlan, setFilterPlan] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [newSubscription, setNewSubscription] = useState({
    organizationId: '',
    planType: 'basic' as const,
    maxUsers: 10,
    autoRenew: true
  });

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/billing/subscriptions');
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data);
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/billing/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSubscription),
      });
      
      if (response.ok) {
        setShowCreateModal(false);
        setNewSubscription({
          organizationId: '',
          planType: 'basic',
          maxUsers: 10,
          autoRenew: true
        });
        fetchSubscriptions();
      }
    } catch (error) {
      console.error('Error creating subscription:', error);
    }
  };

  const handleUpgradeSubscription = async (subscriptionId: string, newPlanType: string) => {
    try {
      const response = await fetch(`/api/billing/subscriptions/${subscriptionId}/upgrade`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ planType: newPlanType }),
      });
      
      if (response.ok) {
        setShowUpgradeModal(false);
        fetchSubscriptions();
      }
    } catch (error) {
      console.error('Error upgrading subscription:', error);
    }
  };

  const handleCancelSubscription = async (subscriptionId: string) => {
    if (!confirm('Are you sure you want to cancel this subscription?')) return;
    
    try {
      const response = await fetch(`/api/billing/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST',
      });
      
      if (response.ok) {
        fetchSubscriptions();
      }
    } catch (error) {
      console.error('Error cancelling subscription:', error);
    }
  };

  const handleRenewSubscription = async (subscriptionId: string) => {
    try {
      const response = await fetch(`/api/billing/subscriptions/${subscriptionId}/renew`, {
        method: 'POST',
      });
      
      if (response.ok) {
        fetchSubscriptions();
      }
    } catch (error) {
      console.error('Error renewing subscription:', error);
    }
  };

  const handleSuspendSubscription = async (subscriptionId: string) => {
    if (!confirm('Are you sure you want to suspend this subscription?')) return;
    
    try {
      const response = await fetch(`/api/billing/subscriptions/${subscriptionId}/suspend`, {
        method: 'POST',
      });
      
      if (response.ok) {
        fetchSubscriptions();
      }
    } catch (error) {
      console.error('Error suspending subscription:', error);
    }
  };

  const handleReactivateSubscription = async (subscriptionId: string) => {
    try {
      const response = await fetch(`/api/billing/subscriptions/${subscriptionId}/reactivate`, {
        method: 'POST',
      });
      
      if (response.ok) {
        fetchSubscriptions();
      }
    } catch (error) {
      console.error('Error reactivating subscription:', error);
    }
  };

  const getPlanColor = (planType: string) => {
    switch (planType) {
      case 'basic': return 'bg-gray-100 text-gray-800';
      case 'premium': return 'bg-blue-100 text-blue-800';
      case 'enterprise': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-yellow-100 text-yellow-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'suspended': return <AlertCircle className="w-4 h-4" />;
      case 'expired': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatPlanType = (planType: string) => {
    return planType.charAt(0).toUpperCase() + planType.slice(1);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getDaysUntilExpiry = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredSubscriptions = subscriptions.filter(subscription => {
    const matchesSearch = subscription.organizationId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subscription.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || subscription.status === filterStatus;
    const matchesPlan = filterPlan === 'all' || subscription.planType === filterPlan;
    
    return matchesSearch && matchesStatus && matchesPlan;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage organization subscriptions and billing
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Plus className="-ml-1 mr-2 h-4 w-4" />
          New Subscription
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search subscriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
            <option value="suspended">Suspended</option>
            <option value="expired">Expired</option>
          </select>
          <select
            value={filterPlan}
            onChange={(e) => setFilterPlan(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Plans</option>
            <option value="basic">Basic</option>
            <option value="premium">Premium</option>
            <option value="enterprise">Enterprise</option>
          </select>
        </div>
      </div>

      {/* Subscriptions Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSubscriptions.map((subscription) => {
          const daysUntilExpiry = getDaysUntilExpiry(subscription.endDate);
          const isExpiringSoon = daysUntilExpiry <= 30 && daysUntilExpiry > 0;
          const isExpired = daysUntilExpiry <= 0;
          
          return (
            <div key={subscription.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <CreditCard className="h-5 w-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-900">{subscription.id}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPlanColor(subscription.planType)}`}>
                    {formatPlanType(subscription.planType)}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(subscription.status)}`}>
                    {getStatusIcon(subscription.status)}
                    <span className="ml-1">{subscription.status}</span>
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500">Organization</p>
                  <p className="text-sm font-medium text-gray-900">{subscription.organizationId}</p>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Monthly Price</p>
                    <p className="text-lg font-semibold text-gray-900">{formatCurrency(subscription.monthlyPrice)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Users</p>
                    <p className="text-sm font-medium text-gray-900">
                      {subscription.currentUsers} / {subscription.maxUsers}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Period</p>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {new Date(subscription.startDate).toLocaleDateString()} - {new Date(subscription.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  {isExpiringSoon && (
                    <p className="text-xs text-yellow-600 mt-1">
                      Expires in {daysUntilExpiry} days
                    </p>
                  )}
                  {isExpired && (
                    <p className="text-xs text-red-600 mt-1">
                      Expired {Math.abs(daysUntilExpiry)} days ago
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-2">Features</p>
                  <div className="flex flex-wrap gap-1">
                    {subscription.features.slice(0, 3).map((feature, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {feature}
                      </span>
                    ))}
                    {subscription.features.length > 3 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        +{subscription.features.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 text-gray-400 mr-1" />
                    <span className={subscription.autoRenew ? 'text-green-600' : 'text-gray-500'}>
                      {subscription.autoRenew ? 'Auto-renew enabled' : 'Auto-renew disabled'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 flex flex-wrap gap-2">
                {subscription.status === 'active' && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedSubscription(subscription);
                        setShowUpgradeModal(true);
                      }}
                      className="flex-1 inline-flex justify-center items-center px-3 py-1 border border-blue-300 text-xs font-medium rounded text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Upgrade
                    </button>
                    <button
                      onClick={() => handleSuspendSubscription(subscription.id)}
                      className="flex-1 inline-flex justify-center items-center px-3 py-1 border border-yellow-300 text-xs font-medium rounded text-yellow-700 bg-yellow-50 hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                    >
                      Suspend
                    </button>
                    <button
                      onClick={() => handleCancelSubscription(subscription.id)}
                      className="flex-1 inline-flex justify-center items-center px-3 py-1 border border-red-300 text-xs font-medium rounded text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      Cancel
                    </button>
                  </>
                )}
                {subscription.status === 'suspended' && (
                  <button
                    onClick={() => handleReactivateSubscription(subscription.id)}
                    className="w-full inline-flex justify-center items-center px-3 py-1 border border-green-300 text-xs font-medium rounded text-green-700 bg-green-50 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Reactivate
                  </button>
                )}
                {(subscription.status === 'expired' || subscription.status === 'cancelled') && (
                  <button
                    onClick={() => handleRenewSubscription(subscription.id)}
                    className="w-full inline-flex justify-center items-center px-3 py-1 border border-blue-300 text-xs font-medium rounded text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Renew
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredSubscriptions.length === 0 && (
        <div className="text-center py-12">
          <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            {searchTerm || filterStatus !== 'all' || filterPlan !== 'all'
              ? 'No subscriptions found'
              : 'No subscriptions yet'
            }
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || filterStatus !== 'all' || filterPlan !== 'all'
              ? 'Try adjusting your filters'
              : 'Get started by creating your first subscription'
            }
          </p>
          {!searchTerm && filterStatus === 'all' && filterPlan === 'all' && (
            <div className="mt-6">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="-ml-1 mr-2 h-4 w-4" />
                New Subscription
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Subscription Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowCreateModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleCreateSubscription}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Create New Subscription
                      </h3>
                      <div className="mt-4 space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Organization ID
                          </label>
                          <input
                            type="text"
                            required
                            value={newSubscription.organizationId}
                            onChange={(e) => setNewSubscription({ ...newSubscription, organizationId: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Organization identifier"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Plan Type
                          </label>
                          <select
                            value={newSubscription.planType}
                            onChange={(e) => setNewSubscription({ ...newSubscription, planType: e.target.value as any })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="basic">Basic - $29/month</option>
                            <option value="premium">Premium - $79/month</option>
                            <option value="enterprise">Enterprise - $199/month</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Max Users
                          </label>
                          <input
                            type="number"
                            min="1"
                            required
                            value={newSubscription.maxUsers}
                            onChange={(e) => setNewSubscription({ ...newSubscription, maxUsers: parseInt(e.target.value) })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="autoRenew"
                            checked={newSubscription.autoRenew}
                            onChange={(e) => setNewSubscription({ ...newSubscription, autoRenew: e.target.checked })}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="autoRenew" className="ml-2 block text-sm text-gray-900">
                            Enable auto-renewal
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Create Subscription
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Subscription Modal */}
      {showUpgradeModal && selectedSubscription && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowUpgradeModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Upgrade Subscription
                    </h3>
                    <div className="mt-4">
                      <p className="text-sm text-gray-500 mb-4">
                        Current plan: <span className="font-medium">{formatPlanType(selectedSubscription.planType)}</span>
                      </p>
                      <div className="space-y-3">
                        {selectedSubscription.planType !== 'premium' && (
                          <button
                            onClick={() => handleUpgradeSubscription(selectedSubscription.id, 'premium')}
                            className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-medium text-gray-900">Premium Plan</h4>
                                <p className="text-sm text-gray-500">Advanced features and priority support</p>
                              </div>
                              <span className="text-lg font-semibold text-gray-900">$79/mo</span>
                            </div>
                          </button>
                        )}
                        {selectedSubscription.planType !== 'enterprise' && (
                          <button
                            onClick={() => handleUpgradeSubscription(selectedSubscription.id, 'enterprise')}
                            className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-medium text-gray-900">Enterprise Plan</h4>
                                <p className="text-sm text-gray-500">Full feature access and dedicated support</p>
                              </div>
                              <span className="text-lg font-semibold text-gray-900">$199/mo</span>
                            </div>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(false)}
                  className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};