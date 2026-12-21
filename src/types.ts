export interface Customer {
  _id: string;
  name: string;
  email: string;
  age: number;
  tier: "bronze" | "silver" | "gold";
  address: { city: string; region: string };
  interests: string[];
  registeredAt: Date;
  phone?: string;
}

export interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  rating: number;
  tags: string[];
}

export interface OrderItem {
  productId: string;
  qty: number;
  unitPrice: number;
}

export interface Order {
  _id: string;
  customerId: string;
  orderDate: Date;
  status: "pending" | "shipped" | "delivered" | "cancelled";
  paymentMethod: "card" | "paypal" | "bank_transfer";
  shippingCity: string;
  items: OrderItem[];
  total: number;
}
