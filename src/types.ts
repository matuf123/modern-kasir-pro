export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Transaction {
  id: string;
  date: Date;
  items: CartItem[];
  total: number;
  subtotal: number;
  tax: number;
  paymentMethod: 'cash' | 'card' | 'qris';
  amountPaid: number;
  change: number;
}

export type View = 'pos' | 'transactions' | 'inventory';
