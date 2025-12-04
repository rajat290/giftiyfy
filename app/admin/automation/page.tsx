'use client';

import { useState, useEffect } from 'react';
import { Mail, Bell, Clock, BarChart3, Play, Settings } from 'lucide-react';

export default function AutomationAdminPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'templates' | 'reminders' | 'notifications'>('overview');
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    // Mock data - in real app, fetch from API
    setStats({
      reminders: { total: 45, sent: 32, pending: 13 },
      notifications: { total: 1200, successful: 1150 },
      emailTemplates: 8
    });
    setLoading(false);
  };

  const testEmailConfiguration = async () => {
    try {
      // Test email configuration
      alert('Email configuration test triggered');
    } catch (error) {
      console.error('Error testing email:', error);
    }
  };

  if (loading) {
    return <div className="p-6">Loading automation data...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Automation & Reminders</h1>
        <div className="flex space-x-3">
          <button
            onClick={testEmailConfiguration}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Test Email Config
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Run Automation
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: BarChart3 },
            { id: 'templates', name: 'Email Templates', icon: Mail },
            { id: 'reminders', name: 'Reminders', icon: Clock },
            { id: 'notifications', name: 'Notifications', icon: Bell }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon size={16} className="mr-2" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow border">
        {activeTab === 'overview' && <AutomationOverview stats={stats} />}
        {activeTab === 'templates' && <EmailTemplatesTab />}
        {activeTab === 'reminders' && <RemindersTab />}
        {activeTab === 'notifications' && <NotificationsTab />}
      </div>
    </div>
  );
}

function AutomationOverview({ stats }: { stats: any }) {
  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">Automation Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Reminders</p>
              <p className="text-2xl font-bold text-blue-900">{stats.reminders.total}</p>
              <p className="text-xs text-blue-700">
                {stats.reminders.sent} sent • {stats.reminders.pending} pending
              </p>
            </div>
            <Clock className="text-blue-600" size={24} />
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Notifications</p>
              <p className="text-2xl font-bold text-green-900">{stats.notifications.total}</p>
              <p className="text-xs text-green-700">
                {stats.notifications.successful} successful
              </p>
            </div>
            <Bell className="text-green-600" size={24} />
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Email Templates</p>
              <p className="text-2xl font-bold text-purple-900">{stats.emailTemplates}</p>
              <p className="text-xs text-purple-700">Active templates</p>
            </div>
            <Mail className="text-purple-600" size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold mb-3">Quick Actions</h3>
          <div className="space-y-2">
            <button className="flex items-center text-blue-600 hover:text-blue-800 w-full text-left">
              <Play size={16} className="mr-2" />
              Process Due Reminders
            </button>
            <button className="flex items-center text-green-600 hover:text-green-800 w-full text-left">
              <Play size={16} className="mr-2" />
              Create Birthday Reminders
            </button>
            <button className="flex items-center text-purple-600 hover:text-purple-800 w-full text-left">
              <Settings size={16} className="mr-2" />
              Email Configuration
            </button>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold mb-3">System Status</h3>
          <div className="text-sm space-y-2">
            <div className="flex justify-between">
              <span>Email Service:</span>
              <span className="text-green-600">✅ Operational</span>
            </div>
            <div className="flex justify-between">
              <span>Reminder Scheduler:</span>
              <span className="text-green-600">✅ Running</span>
            </div>
            <div className="flex justify-between">
              <span>Last Automation Run:</span>
              <span>2 hours ago</span>
            </div>
            <div className="flex justify-between">
              <span>Next Scheduled Run:</span>
              <span>Tomorrow 9:00 AM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmailTemplatesTab() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data
    setTemplates([
      {
        _id: '1',
        name: 'Order Confirmation',
        slug: 'order-confirmation',
        category: 'order',
        isActive: true,
        variables: ['orderId', 'customerName', 'orderDate', 'totalAmount']
      },
      {
        _id: '2',
        name: 'Birthday Reminder',
        slug: 'birthday-reminder',
        category: 'reminder',
        isActive: true,
        variables: ['friendName', 'birthdayDate', 'daysUntil']
      }
    ]);
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="p-6">Loading templates...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Email Templates</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          New Template
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Template Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Slug
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Variables
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {templates.map((template) => (
              <tr key={template._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{template.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{template.slug}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 capitalize">
                    {template.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      template.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {template.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">
                    {template.variables.map((variable: string) => (
                      <span key={variable} className="inline-block bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs mr-1 mb-1">
                        {variable}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button className="text-blue-600 hover:text-blue-900 mr-3">
                    Edit
                  </button>
                  <button className="text-green-600 hover:text-green-900 mr-3">
                    Test
                  </button>
                  <button className="text-red-600 hover:text-red-900">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RemindersTab() {
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data
    setReminders([
      {
        _id: '1',
        user: { firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
        type: 'birthday',
        title: "John's Birthday",
        date: new Date('2024-12-25'),
        reminderDate: new Date('2024-12-18'),
        sent: false
      },
      {
        _id: '2',
        user: { firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com' },
        type: 'anniversary',
        title: "Jane's Anniversary",
        date: new Date('2024-11-15'),
        reminderDate: new Date('2024-11-08'),
        sent: true
      }
    ]);
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="p-6">Loading reminders...</div>;
  }

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">Reminder Management</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Event
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Event Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Reminder Date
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
            {reminders.map((reminder) => (
              <tr key={reminder._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {reminder.user.firstName} {reminder.user.lastName}
                  </div>
                  <div className="text-sm text-gray-500">{reminder.user.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                    {reminder.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{reminder.title}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(reminder.date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(reminder.reminderDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      reminder.sent
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {reminder.sent ? 'Sent' : 'Pending'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button className="text-blue-600 hover:text-blue-900 mr-3">
                    Edit
                  </button>
                  <button className="text-red-600 hover:text-red-900">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NotificationsTab() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data
    setNotifications([
      {
        _id: '1',
        user: { firstName: 'John', lastName: 'Doe' },
        type: 'email',
        title: 'Order Confirmation',
        status: 'sent',
        sentAt: new Date('2024-01-15T10:30:00'),
        category: 'order'
      },
      {
        _id: '2',
        user: { firstName: 'Jane', lastName: 'Smith' },
        type: 'email',
        title: 'Birthday Reminder',
        status: 'delivered',
        sentAt: new Date('2024-01-14T09:15:00'),
        category: 'reminder'
      }
    ]);
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="p-6">Loading notifications...</div>;
  }

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">Notification History</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sent At
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {notifications.map((notification) => (
              <tr key={notification._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {notification.user.firstName} {notification.user.lastName}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                    {notification.type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">{notification.title}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 capitalize">
                    {notification.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      notification.status === 'sent' || notification.status === 'delivered'
                        ? 'bg-green-100 text-green-800'
                        : notification.status === 'failed'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {notification.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(notification.sentAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}