import { useCallback, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import { Product, Supplier, StockMovement, PurchaseOrder, PurchaseOrderItem } from '../types';
import { generateId, checkLowStock } from '../utils/helpers';

export const useInventoryOperations = () => {
  const { state, dispatch } = useInventory();

  const addProduct = useCallback((productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const product: Product = {
      ...productData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    dispatch({ type: 'ADD_PRODUCT', payload: product });
    return product;
  }, [dispatch]);

  const updateProduct = useCallback((product: Product) => {
    const updatedProduct = { ...product, updatedAt: new Date() };
    dispatch({ type: 'UPDATE_PRODUCT', payload: updatedProduct });
  }, [dispatch]);

  const addStockMovement = useCallback((productId: string, type: 'IN' | 'OUT' | 'ADJUSTMENT', quantity: number, reason: string) => {
    const movement: StockMovement = {
      id: generateId(),
      productId,
      type,
      quantity,
      reason,
      reference: `REF-${Date.now()}`,
      userId: 'current-user',
      createdAt: new Date(),
    };

    // Update product quantity
    const product = state.products.find(p => p.id === productId);
    if (product) {
      const newQuantity = type === 'IN' 
        ? product.quantity + quantity 
        : type === 'OUT' 
        ? Math.max(0, product.quantity - quantity)
        : quantity;
      
      updateProduct({ ...product, quantity: newQuantity });
    }

    dispatch({ type: 'ADD_STOCK_MOVEMENT', payload: movement });
  }, [state.products, dispatch, updateProduct]);

  const addSupplier = useCallback((supplierData: Omit<Supplier, 'id' | 'createdAt'>) => {
    const supplier: Supplier = {
      ...supplierData,
      id: generateId(),
      createdAt: new Date(),
    };
    dispatch({ type: 'ADD_SUPPLIER', payload: supplier });
    return supplier;
  }, [dispatch]);

  const createPurchaseOrder = useCallback((supplierId: string, items: Omit<PurchaseOrderItem, 'id' | 'totalPrice'>[]) => {
    const orderItems: PurchaseOrderItem[] = items.map(item => ({
      ...item,
      id: generateId(),
      totalPrice: item.quantity * item.unitPrice,
    }));

    const totalAmount = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);

    const purchaseOrder: PurchaseOrder = {
      id: generateId(),
      supplierId,
      status: 'PENDING',
      orderDate: new Date(),
      expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      items: orderItems,
      totalAmount,
      notes: '',
    };

    dispatch({ type: 'ADD_PURCHASE_ORDER', payload: purchaseOrder });
    return purchaseOrder;
  }, [dispatch]);

  const checkAndCreateReorders = useCallback(() => {
    const lowStockProducts = state.products.filter(p => p.quantity <= p.minStock);
    
    lowStockProducts.forEach(product => {
      const supplier = state.suppliers.find(s => s.id === product.supplierId);
      if (supplier && supplier.isActive) {
        const reorderQuantity = product.maxStock - product.quantity;
        
        createPurchaseOrder(supplier.id, [{
          productId: product.id,
          quantity: reorderQuantity,
          unitPrice: product.cost,
        }]);
      }
    });
  }, [state.products, state.suppliers, createPurchaseOrder]);

  // Check for low stock alerts
  useEffect(() => {
    const alerts = checkLowStock(state.products);
    alerts.forEach(alert => {
      dispatch({ type: 'ADD_ALERT', payload: alert });
    });
  }, [state.products, dispatch]);

  return {
    addProduct,
    updateProduct,
    addStockMovement,
    addSupplier,
    createPurchaseOrder,
    checkAndCreateReorders,
  };
};