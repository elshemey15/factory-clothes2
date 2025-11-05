export interface Product {
  id: number;
  name: string;
  category: string;
  sizes: string[];
  costPrice: number;
  sellingPrice: number;
  quantityMade: number;
  quantitySold: number;
  imageUrl?: string;
}

export interface RawMaterial {
  id: number;
  name: string;
  type: 'قماش' | 'خيط' | 'سحاب' | 'زر' | 'اكسسوار';
  supplier: string;
  costPerUnit: number;
  unit: 'متر' | 'بكرة' | 'قطعة';
  quantityInStock: number;
  minStockAlert: number;
}

export interface StockMovement {
  id: number;
  productId: number;
  productName: string;
  type: 'in' | 'out';
  quantity: number;
  date: string;
  notes?: string;
}

export interface Employee {
  id: number;
  name: string;
  role: string;
  salary: number;
  phone: string;
}

export interface Expense {
  id: number;
  description: string;
  amount: number;
  category: 'رواتب' | 'خامات' | 'فواتير' | 'صيانة' | 'متنوعات';
  date: string; // ISO String
}

export interface SalesOrderItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number; // price per unit at time of sale
}

export interface SalesOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  date: string; // ISO String
  items: SalesOrderItem[];
  totalAmount: number;
  status: 'قيد التنفيذ' | 'مكتمل' | 'ملغي';
}
