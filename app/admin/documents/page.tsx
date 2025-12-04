'use client';

import { useState, useEffect } from 'react';
import { Download, FileText, Filter, Search, Send, DollarSign } from 'lucide-react';

export default function DocumentsAdminPage() {
  const [activeTab, setActiveTab] = useState<'invoices' | 'templates'>('invoices');
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    startDate: '',
    endDate: '',
    search: ''
  });

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    // Mock data - in real app, fetch from API
    setInvoices([
      {
        _id: '1',
        invoiceNumber: 'INV-20240115-001',
        order: { orderId: 'ORD-001' },
        user: { firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
        issueDate: new Date('2024-01-15'),
        totalAmount: 2499.00,
        status: 'paid',
        items: [
          { name: 'Birthday Bouquet', quantity: 1, unitPrice: 1999, total: 1999 },
          { name: 'Chocolate Box', quantity: 1, unitPrice: 500, total: 500 }
        ]
      },
      {
        _id: '2',
        invoiceNumber: 'INV-20240114-002',
        order: { orderId: 'ORD-002' },
        user: { firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com' },
        issueDate: new Date('2024-01-14'),
        totalAmount: 1599.00,
        status: 'sent',
        items: [
          { name: 'Anniversary Flowers', quantity: 1, unitPrice: 1599, total: 1599 }
        ]
      }
    ]);
    setLoading(false);
  };

  const downloadInvoice = async (invoiceId: string) => {
    try {
      // In real app, call API to download PDF
      alert(`Downloading invoice ${invoiceId}`);
    } catch (error) {
      console.error('Error downloading invoice:', error);
    }
  };

  const sendInvoice = async (invoiceId: string) => {
    try {
      // In real app, call API to send invoice via email
      alert(`Sending invoice ${invoiceId} via email`);
    } catch (error) {
      console.error('Error sending invoice:', error);
    }
  };

  if (loading) {
    return <div className="p-6">Loading documents...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Document Management</h1>
        <div className="flex space-x-3">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Generate Invoices
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'invoices', name: 'Invoices', icon: FileText },
            { id: 'templates', name: 'Templates', icon: Download }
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
        {activeTab === 'invoices' && (
          <InvoicesTab
            invoices={invoices}
            filters={filters}
            onFilterChange={setFilters}
            onDownload={downloadInvoice}
            onSend={sendInvoice}
          />
        )}
        {activeTab === 'templates' && <TemplatesTab />}
      </div>
    </div>
  );
}

function InvoicesTab({ invoices, filters, onFilterChange, onDownload, onSend }: any) {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Invoice Management</h2>
        
        <div className="flex space-x-3">
          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Invoice Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Issue Date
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
              <tr key={invoice._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {invoice.user.firstName} {invoice.user.lastName}
                  </div>
                  <div className="text-sm text-gray-500">{invoice.user.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{invoice.order.orderId}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(invoice.issueDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex items-center">
                    <DollarSign size={14} className="text-green-600 mr-1" />
                    ₹{invoice.totalAmount.toFixed(2)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      invoice.status === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : invoice.status === 'sent'
                        ? 'bg-blue-100 text-blue-800'
                        : invoice.status === 'draft'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {invoice.status.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => onDownload(invoice._id)}
                    className="text-blue-600 hover:text-blue-900 mr-3 flex items-center"
                  >
                    <Download size={14} className="mr-1" />
                    PDF
                  </button>
                  <button
                    onClick={() => onSend(invoice._id)}
                    className="text-green-600 hover:text-green-900 mr-3 flex items-center"
                  >
                    <Send size={14} className="mr-1" />
                    Send
                  </button>
                  <select
                    value={invoice.status}
                    onChange={(e) => console.log('Update status:', e.target.value)}
                    className="text-xs border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-900">{invoices.length}</div>
          <div className="text-sm text-blue-600">Total Invoices</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-900">
            {invoices.filter(i => i.status === 'paid').length}
          </div>
          <div className="text-sm text-green-600">Paid</div>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-yellow-900">
            {invoices.filter(i => i.status === 'sent').length}
          </div>
          <div className="text-sm text-yellow-600">Sent</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-purple-900">
            ₹{invoices.reduce((sum, inv) => sum + inv.totalAmount, 0).toFixed(2)}
          </div>
          <div className="text-sm text-purple-600">Total Revenue</div>
        </div>
      </div>
    </div>
  );
}

function TemplatesTab() {
  const [templates, setTemplates] = useState<any[]>([]);

  useEffect(() => {
    // Mock data
    setTemplates([
      {
        _id: '1',
        name: 'Standard Invoice',
        type: 'invoice',
        isActive: true,
        isDefault: true
      },
      {
        _id: '2',
        name: 'Packing Slip',
        type: 'packing-slip',
        isActive: true,
        isDefault: true
      }
    ]);
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">Document Templates</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <div key={template._id} className="border border-gray-200 rounded-lg p-4">
            <FileText size={32} className="text-gray-400 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">{template.name}</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Type: <span className="capitalize">{template.type}</span></div>
              <div>Status: 
                <span className={`ml-1 ${template.isActive ? 'text-green-600' : 'text-red-600'}`}>
                  {template.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              {template.isDefault && (
                <div className="text-blue-600">Default Template</div>
              )}
            </div>
            <div className="flex space-x-2 mt-3">
              <button className="text-blue-600 text-sm hover:text-blue-800">
                Edit
              </button>
              <button className="text-green-600 text-sm hover:text-green-800">
                Preview
              </button>
              {!template.isDefault && (
                <button className="text-purple-600 text-sm hover:text-purple-800">
                  Set Default
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold mb-2">Template Variables</h3>
        <div className="text-sm text-gray-600">
          Available variables for templates: 
          <span className="ml-2 inline-block bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs mr-1">
            {'{{invoiceNumber}}'}
          </span>
          <span className="inline-block bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs mr-1">
            {'{{customerName}}'}
          </span>
          <span className="inline-block bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs mr-1">
            {'{{totalAmount}}'}
          </span>
          <span className="inline-block bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs">
            {'{{issueDate}}'}
          </span>
        </div>
      </div>
    </div>
  );
}