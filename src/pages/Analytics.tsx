import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Download, TrendingUp, TrendingDown, Package, DollarSign } from 'lucide-react';
import { formatCurrency, calculateInventoryValue, exportToCSV } from '../utils/helpers';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

const Analytics: React.FC = () => {
  const { state } = useInventory();
  const [dateRange, setDateRange] = useState('30');

  const totalValue = calculateInventoryValue(state.products);
  const lowStockCount = state.products.filter(p => p.quantity <= p.minStock).length;
  const outOfStockCount = state.products.filter(p => p.quantity === 0).length;
  const totalProducts = state.products.length;

  // Category analysis
  const categoryData = state.products.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = { quantity: 0, value: 0, products: 0 };
    }
    acc[product.category].quantity += product.quantity;
    acc[product.category].value += product.quantity * product.cost;
    acc[product.category].products += 1;
    return acc;
  }, {} as Record<string, { quantity: number; value: number; products: number }>);

  const categoryChartData = Object.entries(categoryData).map(([category, data]) => ({
    category,
    quantity: data.quantity,
    value: data.value,
    products: data.products,
  }));

  // Stock movement trends
  const getDateRange = () => {
    const days = parseInt(dateRange);
    const endDate = new Date();
    const startDate = subDays(endDate, days);
    return { startDate, endDate };
  };

  const { startDate, endDate } = getDateRange();
  const filteredMovements = state.stockMovements.filter(
    movement => movement.createdAt >= startDate && movement.createdAt <= endDate
  );

  const movementTrends = filteredMovements.reduce((acc, movement) => {
    const date = format(movement.createdAt, 'MMM dd');
    if (!acc[date]) {
      acc[date] = { date, in: 0, out: 0, net: 0 };
    }
    if (movement.type === 'IN') {
      acc[date].in += movement.quantity;
    } else if (movement.type === 'OUT') {
      acc[date].out += movement.quantity;
    }
    acc[date].net = acc[date].in - acc[date].out;
    return acc;
  }, {} as Record<string, { date: string; in: number; out: number; net: number }>);

  const trendData = Object.values(movementTrends).sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Top products by value
  const topProductsByValue = state.products
    .map(product => ({
      ...product,
      totalValue: product.quantity * product.cost,
    }))
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 10);

  // Stock status distribution
  const stockStatusData = [
    { name: 'In Stock', value: state.products.filter(p => p.quantity > p.minStock).length, color: '#10B981' },
    { name: 'Low Stock', value: lowStockCount, color: '#F59E0B' },
    { name: 'Out of Stock', value: outOfStockCount, color: '#EF4444' },
  ];

  const handleExport = (type: string) => {
    switch (type) {
      case 'products':
        exportToCSV(state.products, 'products-report.csv');
        break;
      case 'movements':
        exportToCSV(filteredMovements, 'stock-movements-report.csv');
        break;
      case 'categories':
        exportToCSV(categoryChartData, 'category-analysis.csv');
        break;
      default:
        break;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
        <div className="flex space-x-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-blue-500 p-3 rounded-lg">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-semibold text-gray-900">{totalProducts}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-green-500 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Inventory Value</p>
              <p className="text-2xl font-semibold text-gray-900">{formatCurrency(totalValue)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-yellow-500 p-3 rounded-lg">
              <TrendingDown className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-semibold text-gray-900">{lowStockCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="bg-red-500 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Out of Stock</p>
              <p className="text-2xl font-semibold text-gray-900">{outOfStockCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Stock Movement Trends</h2>
            <button
              onClick={() => handleExport('movements')}
              className="text-blue-600 hover:text-blue-800 flex items-center space-x-1"
            >
              <Download size={16} />
              <span>Export</span>
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="in" stroke="#10B981" name="Stock In" />
              <Line type="monotone" dataKey="out" stroke="#EF4444" name="Stock Out" />
              <Line type="monotone" dataKey="net" stroke="#3B82F6" name="Net Change" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Stock Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stockStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {stockStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Category Analysis</h2>
            <button
              onClick={() => handleExport('categories')}
              className="text-blue-600 hover:text-blue-800 flex items-center space-x-1"
            >
              <Download size={16} />
              <span>Export</span>
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip formatter={(value, name) => [
                name === 'value' ? formatCurrency(value as number) : value,
                name === 'value' ? 'Total Value' : name === 'quantity' ? 'Total Quantity' : 'Product Count'
              ]} />
              <Bar dataKey="quantity" fill="#3B82F6" name="quantity" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Top Products by Value</h2>
            <button
              onClick={() => handleExport('products')}
              className="text-blue-600 hover:text-blue-800 flex items-center space-x-1"
            >
              <Download size={16} />
              <span>Export</span>
            </button>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {topProductsByValue.map((product, index) => (
              <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{formatCurrency(product.totalValue)}</p>
                  <p className="text-xs text-gray-500">{product.quantity} units</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Category Summary</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Products
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Value per Product
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categoryChartData.map((category) => (
                <tr key={category.category}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {category.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {category.products}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {category.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(category.value)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(category.value / category.products)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;