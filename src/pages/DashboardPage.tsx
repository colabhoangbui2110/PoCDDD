import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  Users, 
  MessageSquare, 
  CreditCard, 
  UserCheck,
  Calendar,
  TrendingUp,
  Activity
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const contextCards = [
    {
      title: 'Agile PM',
      description: 'Manage products, backlogs, and sprints',
      icon: Package,
      color: 'bg-blue-500',
      links: [
        { name: 'Products', href: '/products' },
        { name: 'Sprints', href: '/sprints' }
      ],
      stats: { label: 'Active Products', value: '12' }
    },
    {
      title: 'Collaboration',
      description: 'Users and team discussions',
      icon: MessageSquare,
      color: 'bg-green-500',
      links: [
        { name: 'Users', href: '/users' },
        { name: 'Discussions', href: '/discussions' }
      ],
      stats: { label: 'Active Users', value: '48' }
    },
    {
      title: 'Billing',
      description: 'Subscription and payment management',
      icon: CreditCard,
      color: 'bg-purple-500',
      links: [
        { name: 'Subscriptions', href: '/subscriptions' }
      ],
      stats: { label: 'Active Subscriptions', value: '8' }
    },
    {
      title: 'HR',
      description: 'Employee management and records',
      icon: UserCheck,
      color: 'bg-orange-500',
      links: [
        { name: 'Employees', href: '/employees' }
      ],
      stats: { label: 'Total Employees', value: '156' }
    }
  ];

  const quickStats = [
    {
      name: 'Total Projects',
      value: '12',
      change: '+4.75%',
      changeType: 'positive',
      icon: Package
    },
    {
      name: 'Active Sprints',
      value: '8',
      change: '+2.02%',
      changeType: 'positive',
      icon: Calendar
    },
    {
      name: 'Team Members',
      value: '48',
      change: '+12.5%',
      changeType: 'positive',
      icon: Users
    },
    {
      name: 'Revenue',
      value: '$24,500',
      change: '+8.2%',
      changeType: 'positive',
      icon: TrendingUp
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your DDD PoC application across all bounded contexts
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {quickStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Icon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {stat.value}
                        </div>
                        <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                          <Activity className="h-4 w-4 flex-shrink-0 self-center" />
                          <span className="ml-1">{stat.change}</span>
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bounded Context Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {contextCards.map((context) => {
          const Icon = context.icon;
          return (
            <div key={context.title} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 p-3 rounded-md ${context.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                      {context.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {context.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">
                      {context.stats.value}
                    </div>
                    <div className="text-sm text-gray-500">
                      {context.stats.label}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4">
                  <div className="flex space-x-3">
                    {context.links.map((link) => (
                      <Link
                        key={link.name}
                        to={link.href}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        {link.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>
        <div className="px-6 py-4">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <Package className="h-5 w-5 text-blue-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">
                  New product "Mobile App v2.0" created
                </p>
                <p className="text-xs text-gray-500">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <Users className="h-5 w-5 text-green-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">
                  3 new team members joined
                </p>
                <p className="text-xs text-gray-500">4 hours ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <Calendar className="h-5 w-5 text-purple-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">
                  Sprint "Q1 Features" completed
                </p>
                <p className="text-xs text-gray-500">1 day ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};