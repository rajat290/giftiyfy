'use client';

import { useState, useEffect } from 'react';
import { Download, Upload, RefreshCw, BarChart3, Package, Users, ShoppingCart } from 'lucide-react';

interface BulkStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  lowStockProducts: number;
}

interface BulkOperation {
  id: string;
  type: 'update' | 'delete' | 'export';
  entity: 'products' | 'orders' | 'customers';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  itemsCount: number;
  createdAt: string;
}

export default function BulkOperationsPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'customers'>('overview');
  const [stats, setStats] = useState<BulkStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [bulkUpdates, setBulkUpdates] = useState({
    status: '',
    priceAdjustment: '',
    adjustmentType: 'fixed'
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/bulk-operations/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkProductUpdate = async () => {
    if (selectedProducts.length === 0) {
      alert('Please select products to update');
      return;
    }

    setProcessing(true);
    try {
      const updates: any = {};
      
      if (bulkUpdates.status) {
        updates.isActive = bulkUpdates.status === 'active';
      }
      
      if (bulkUpdates.priceAdjustment) {
        const adjustment = parseFloat(bulkUpdates.priceAdjustment);
        if (bulkUpdates.adjustmentType === 'percentage') {
          // This would require fetching products first, then calculating new prices
          // For now, we'll just set a flag for backend to handle
          updates.priceAdjustment = {
            type: 'percentage',
            value: adjustment
          };
        } else {
          updates.priceAdjustment = {
            type: 'fixed',
            value: adjustment
          };
        }
      }

      const response = await fetch('/api/admin/bulk-operations/products/bulk-update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          productIds: selectedProducts,
          updates
        })
      });

      const data = await response.json();
      
      if (data.success) {
        alert(`Successfully updated ${data.modifiedCount} products`);
        setSelectedProducts([]);
        setBulkUpdates({ status: '', priceAdjustment: '', adjustmentType: 'fixed' });
        fetchStats();
      } else {
        alert('Error updating products: ' + data.message);
      }
    } catch (error) {
      alert('Error updating products');
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };

  const handleExport = async (entity: 'products' | 'orders' | 'customers') => {
    try {
      const response = await fetch(`/api/admin/bulk-operations/export/${entity}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${entity}-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (error) {
      alert(`Error exporting ${entity}`);
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">Loading bulk operations...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bulk Operations</h1>
        <button 
          onClick={fetchStats}
          className="flex items-center px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
        >
          <RefreshCw size={16} className="mr-2" />
          Refresh
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalProducts || 0}</p>
            </div>
            <Package className="text-blue-600" size={24} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalOrders || 0}</p>
            </div>
            <ShoppingCart className="text-green-600" size={24} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalCustomers || 0}</p>
            </div>
            <Users className="text-purple-600" size={24} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Low Stock</p>
              <p className="text-2xl font-bold text-orange-600">{stats?.lowStockProducts || 0}</p>
            </div>
            <BarChart3 className="text-orange-600" size={24} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: BarChart3 },
            { id: 'products', name: 'Products', icon: Package },
            { id: 'orders', name: 'Orders', icon: ShoppingCart },
            { id: 'customers', name: 'Customers', icon: Users }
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
        {activeTab === 'overview' && <OverviewTab onExport={handleExport} />}
        {activeTab === 'products' && (
          <ProductsTab
            selectedProducts={selectedProducts}
            onSelectionChange={setSelectedProducts}
            bulkUpdates={bulkUpdates}
            onBulkUpdatesChange={setBulkUpdates}
            onBulkUpdate={handleBulkProductUpdate}
            processing={processing}
            onExport={() => handleExport('products')}
          />
        )}
        {activeTab === 'orders' && (
          <OrdersTab onExport={() => handleExport('orders')} />
        )}
        {activeTab === 'customers' && (
          <CustomersTab onExport={() => handleExport('customers')} />
        )}
      </div>
    </div>
  );
}

function OverviewTab({ onExport }: { onExport: (entity: any) => void }) {
  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">Quick Export</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { entity: 'products', label: 'Export Products', description: 'CSV with all product details', icon: Package },
          { entity: 'orders', label: 'Export Orders', description: 'CSV with order history and status', icon: ShoppingCart },
          { entity: 'customers', label: 'Export Customers', description: 'CSV with customer data and stats', icon: Users }
        ].map((item) => (
          <div key={item.entity} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <item.icon size={24} className="text-gray-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">{item.label}</h3>
            <p className="text-sm text-gray-600 mb-4">{item.description}</p>
            <button
              onClick={() => onExport(item.entity)}
              className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              <Download size={16} className="mr-1" />
              Download CSV
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductsTab({ 
  selectedProducts, 
  onSelectionChange, 
  bulkUpdates, 
  onBulkUpdatesChange, 
  onBulkUpdate, 
  processing,
  onExport 
}: any) {
  const [products, setProducts] = useState<any[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  useEffect(() => {
    // Mock data - in real app, fetch from API
    setProducts([
      { _id: '1', name: 'Birthday Bouquet', price: 1299, stock: 15, isActive: true },
      { _id: '2', name: 'Anniversary Flowers', price: 1599, stock: 8, isActive: true },
      { _id: '3', name: 'Chocolate Box', price: 899, stock: 25, isActive: true }
    ]);
  }, []);

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    onSelectionChange(checked ? products.map(p => p._id) : []);
  };

  const handleSelectProduct = (productId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedProducts, productId]);
    } else {
      onSelectionChange(selectedProducts.filter((id: string) => id !== productId));
      setSelectAll(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Bulk Product Operations</h2>
        <button
          onClick={onExport}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download size={16} className="mr-2" />
          Export Products
        </button>
      </div>

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-900 mb-3">
            Bulk Actions ({selectedProducts.length} products selected)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={bulkUpdates.status}
                onChange={(e) => onBulkUpdatesChange({ ...bulkUpdates, status: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">No Change</option>
                <option value="active">Set Active</option>
                <option value="inactive">Set Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price Adjustment</label>
              <div className="flex space-x-2">
                <select
                  value={bulkUpdates.adjustmentType}
                  onChange={(e) => onBulkUpdatesChange({ ...bulkUpdates, adjustmentType: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="fixed">₹</option>
                  <option value="percentage">%</option>
                </select>
                <input
                  type="number"
                  placeholder="Amount"
                  value={bulkUpdates.priceAdjustment}
                  onChange={(e) => onBulkUpdatesChange({ ...bulkUpdates, priceAdjustment: e.target.value })}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-end">
              <button
                onClick={onBulkUpdate}
                disabled={processing}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {processing ? 'Processing...' : 'Apply Updates'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <input
                  type="checkbox"
                  checked={selectAll}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300"
                />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Product
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.map((product) => (
              <tr key={product._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(product._id)}
                    onChange={(e) => handleSelectProduct(product._id, e.target.checked)}
                    className="rounded border-gray-300"
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{product.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">₹{product.price}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`text-sm ${product.stock < 10 ? 'text-orange-600 font-semibold' : 'text-gray-900'}`}>
                    {product.stock}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      product.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersTab({ onExport }: { onExport: () => void }) {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Order Export</h2>
        <button
          onClick={onExport}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download size={16} className="mr-2" />
          Export Orders
        </button>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <ShoppingCart size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Order Management</h3>
        <p className="text-gray-600 mb-4">
          Export all orders with detailed information including customer details, 
          order status, payment information, and delivery schedules.
        </p>
        <p className="text-sm text-gray-500">
          Use the main Orders page for bulk status updates and order management.
        </p>
      </div>
    </div>
  );
}

function CustomersTab({ onExport }: { onExport: () => void }) {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Customer Export</h2>
        <button
          onClick={onExport}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download size={16} className="mr-2" />
          Export Customers
        </button>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <Users size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Customer Data Export</h3>
        <p className="text-gray-600 mb-4">
          Export complete customer database with order history, spending patterns, 
          and contact information for marketing and analysis.
        </p>
        <p className="text-sm text-gray-500">
          Includes customer lifetime value and engagement metrics.
        </p>
      </div>
    </div>
  );
}