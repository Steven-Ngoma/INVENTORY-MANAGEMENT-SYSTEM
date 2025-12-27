import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import { ThemeProvider } from './context/ThemeContext';
import { useInventoryOperations } from './hooks/useInventoryOperations';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Suppliers from './pages/Suppliers';
import Orders from './pages/Orders';
import Scanner from './pages/Scanner';
import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';

const SampleDataLoader: React.FC = () => {
  const { state } = useInventory();
  const { addProduct, addSupplier } = useInventoryOperations();

  useEffect(() => {
    if (state.products.length > 0) return;

    const supplier1 = addSupplier({
      name: 'Tech Supplies Inc.',
      email: 'orders@techsupplies.com',
      phone: '+1-555-0123',
      address: '123 Business Ave, Tech City, TC 12345',
      contactPerson: 'John Smith',
      paymentTerms: 'Net 30',
      isActive: true,
    });

    const supplier2 = addSupplier({
      name: 'Office Solutions Ltd.',
      email: 'sales@officesolutions.com',
      phone: '+1-555-0456',
      address: '456 Commerce St, Business Town, BT 67890',
      contactPerson: 'Sarah Johnson',
      paymentTerms: 'Net 60',
      isActive: true,
    });

    addProduct({
      name: 'Wireless Mouse',
      sku: 'WM-001',
      barcode: '123456789012',
      category: 'Electronics',
      description: 'Ergonomic wireless mouse',
      price: 29.99,
      cost: 15.00,
      quantity: 150,
      minStock: 20,
      maxStock: 200,
      supplierId: supplier1.id,
      location: 'A1-B2',
    });

    addProduct({
      name: 'USB-C Cable',
      sku: 'UC-002',
      barcode: '234567890123',
      category: 'Electronics',
      description: '6ft USB-C cable',
      price: 12.99,
      cost: 6.50,
      quantity: 8,
      minStock: 25,
      maxStock: 100,
      supplierId: supplier1.id,
      location: 'A2-C1',
    });

    addProduct({
      name: 'Office Chair',
      sku: 'OC-003',
      barcode: '345678901234',
      category: 'Furniture',
      description: 'Ergonomic office chair',
      price: 199.99,
      cost: 120.00,
      quantity: 0,
      minStock: 5,
      maxStock: 25,
      supplierId: supplier2.id,
      location: 'B1-A1',
    });
  }, [state.products.length, addProduct, addSupplier]);

  return null;
};

const AppContent: React.FC = () => {
  return (
    <Router>
      <Layout>
        <SampleDataLoader />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </Layout>
    </Router>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <InventoryProvider>
        <AppContent />
      </InventoryProvider>
    </ThemeProvider>
  );
};

export default App;