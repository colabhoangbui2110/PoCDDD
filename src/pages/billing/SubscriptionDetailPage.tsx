import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Calendar, DollarSign, Users, Settings, Download, AlertCircle, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Subscription {
  id: string;
  planName: string;
  planType: 'basic' | 'pro' | 'enterprise';
  status: 'active' | 'cancelled' | 'expired' | 'pending';
  startDate: string;
  endDate: string;
  nextBillingDate?: string;
  amount: number;
  currency: string;
  billingCycle: 'monthly' | 'yearly';
  seats: number;
  usedSeats: number;
  features: string[];
  paymentMethod: {
    type: 'card' | 'bank';
    last4: string;
    brand?: string;
  };
  customer: {
    id: string;
    name: string;
    email: string;
    company?: string;
  };
}

interface Invoice {
  id: string;
  number: string;
  date: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  downloadUrl?: string;
}

interface UsageMetric {
  name: string;
  current: number;
  limit: number;
  unit: string;
}

export function SubscriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [usageMetrics, setUsageMetrics] = useState<UsageMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    // Mock data - in a real app, this would fetch from API
    const mockSubscription: Subscription = {
      id: id || '1',
      planName: 'Professional Plan',
      planType: 'pro',
      status: 'active',
      startDate: '2023-06-15',
      endDate: '2024-06-15',
      nextBillingDate: '2024-02-15',
      amount: 99.99,
      currency: 'USD',
      billingCycle: 'monthly',
      seats: 10,
      usedSeats: 7,
      features: [
        'Unlimited Projects',
        'Advanced Analytics',
        'Priority Support',
        'Custom Integrations',
        'Team Collaboration',
        'Advanced Security'
      ],
      paymentMethod: {
        type: 'card',
        last4: '4242',
        brand: 'Visa'
      },
      customer: {
        id: 'cust_1',
        name: 'John Smith',
        email: 'john.smith@company.com',
        company: 'Acme Corporation'
      }
    };

    const mockInvoices: Invoice[] = [
      {
        id: 'inv_1',
        number: 'INV-2024-001',
        date: '2024-01-15',
        amount: 99.99,
        currency: 'USD',
        status: 'paid',
        downloadUrl: '#'
      },
      {
        id: 'inv_2',
        number: 'INV-2023-012',
        date: '2023-12-15',
        amount: 99.99,
        currency: 'USD',
        status: 'paid',
        downloadUrl: '#'
      },
      {
        id: 'inv_3',
        number: 'INV-2023-011',
        date: '2023-11-15',
        amount: 99.99,
        currency: 'USD',
        status: 'paid',
        downloadUrl: '#'
      }
    ];

    const mockUsageMetrics: UsageMetric[] = [
      {
        name: 'API Calls',
        current: 8500,
        limit: 10000,
        unit: 'calls/month'
      },
      {
        name: 'Storage',
        current: 45.2,
        limit: 100,
        unit: 'GB'
      },
      {
        name: 'Team Members',
        current: 7,
        limit: 10,
        unit: 'users'
      },
      {
        name: 'Projects',
        current: 12,
        limit: 50,
        unit: 'projects'
      }
    ];

    setSubscription(mockSubscription);
    setInvoices(mockInvoices);
    setUsageMetrics(mockUsageMetrics);
    setLoading(false);
  }, [id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      case 'expired': return <Clock className="h-4 w-4" />;
      case 'pending': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getPlanColor = (planType: string) => {
    switch (planType) {
      case 'basic': return 'bg-blue-100 text-blue-800';
      case 'pro': return 'bg-purple-100 text-purple-800';
      case 'enterprise': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getInvoiceStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const getUsagePercentage = (current: number, limit: number) => {
    return Math.min((current / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const handleCancelSubscription = () => {
    if (subscription) {
      setSubscription({
        ...subscription,
        status: 'cancelled'
      });
      setShowCancelModal(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Subscription not found</h2>
        <p className="mt-2 text-gray-600">The subscription you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/subscriptions')}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Back to Subscriptions
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/subscriptions')}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back to Subscriptions
          </button>
        </div>
        <div className="flex space-x-3">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center">
            <Settings className="h-4 w-4 mr-2" />
            Manage Plan
          </button>
          {subscription.status === 'active' && (
            <button
              onClick={() => setShowCancelModal(true)}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
            >
              Cancel Subscription
            </button>
          )}
        </div>
      </div>

      {/* Subscription Overview */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{subscription.planName}</h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPlanColor(subscription.planType)}`}>
                  {subscription.planType.charAt(0).toUpperCase() + subscription.planType.slice(1)}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${getStatusColor(subscription.status)}`}>
                  {getStatusIcon(subscription.status)}
                  <span className="ml-1">{subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}</span>
                </span>
              </div>
              <p className="text-gray-600 mb-4">
                {subscription.customer.company && `${subscription.customer.company} • `}
                {subscription.customer.name} ({subscription.customer.email})
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-gray-900">
                {formatCurrency(subscription.amount, subscription.currency)}
              </div>
              <div className="text-sm text-gray-500">per {subscription.billingCycle.replace('ly', '')}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="flex items-center space-x-3">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Start Date</p>
                <p className="font-medium">{formatDate(subscription.startDate)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Calendar className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">End Date</p>
                <p className="font-medium">{formatDate(subscription.endDate)}</p>
              </div>
            </div>
            {subscription.nextBillingDate && (
              <div className="flex items-center space-x-3">
                <DollarSign className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-500">Next Billing</p>
                  <p className="font-medium">{formatDate(subscription.nextBillingDate)}</p>
                </div>
              </div>
            )}
            <div className="flex items-center space-x-3">
              <Users className="h-8 w-8 text-orange-600" />
              <div>
                <p className="text-sm text-gray-500">Seats</p>
                <p className="font-medium">{subscription.usedSeats} / {subscription.seats}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Metrics */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Usage &amp; Limits</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {usageMetrics.map((metric) => {
              const percentage = getUsagePercentage(metric.current, metric.limit);
              return (
                <div key={metric.name} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">{metric.name}</span>
                    <span className="text-sm text-gray-500">
                      {metric.current.toLocaleString()} / {metric.limit.toLocaleString()} {metric.unit}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${getUsageColor(percentage)}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500">
                    {percentage.toFixed(1)}% used
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Plan Features</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {subscription.features.map((feature) => (
              <div key={feature} className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Payment Method</h2>
        </div>
        <div className="p-6">
          <div className="flex items-center space-x-4">
            <CreditCard className="h-8 w-8 text-gray-400" />
            <div>
              <p className="font-medium text-gray-900">
                {subscription.paymentMethod.brand} ending in {subscription.paymentMethod.last4}
              </p>
              <p className="text-sm text-gray-500">Primary payment method</p>
            </div>
            <button className="ml-auto text-blue-600 hover:text-blue-700 text-sm font-medium">
              Update
            </button>
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Recent Invoices</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {invoice.number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(invoice.date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(invoice.amount, invoice.currency)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getInvoiceStatusColor(invoice.status)}`}>
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {invoice.downloadUrl && (
                      <button className="text-blue-600 hover:text-blue-700 flex items-center">
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Cancel Subscription</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to cancel your subscription? You'll continue to have access until {formatDate(subscription.endDate)}.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Keep Subscription
              </button>
              <button
                onClick={handleCancelSubscription}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Cancel Subscription
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}