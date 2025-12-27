export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  description: string;
  price: number;
  cost: number;
  quantity: number;
  minStock: number;
  maxStock: number;
  supplierId: string;
  location: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  contactPerson: string;
  paymentTerms: string;
  isActive: boolean;
  createdAt: Date;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  reason: string;
  reference: string;
  userId: string;
  createdAt: Date;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  status: 'PENDING' | 'APPROVED' | 'RECEIVED' | 'CANCELLED';
  orderDate: Date;
  expectedDate: Date;
  items: PurchaseOrderItem[];
  totalAmount: number;
  notes: string;
}

export interface PurchaseOrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface InventoryAlert {
  id: string;
  productId: string;
  type: 'LOW_STOCK' | 'OUT_OF_STOCK' | 'OVERSTOCK';
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface DashboardStats {
  totalProducts: number;
  lowStockItems: number;
  totalValue: number;
  recentMovements: number;
  topProducts: Array<{
    product: Product;
    movements: number;
  }>;
}