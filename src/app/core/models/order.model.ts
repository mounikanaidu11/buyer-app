import { CartItem } from './cart.model';
export type OrderStatus = 'placed' | 'cancelled';
export interface Address {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  pincode: string;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  items: OrderItem[];
  total: number;
  address: Address;
  createdAt: string;
  status?: OrderStatus;
}

export type NewOrder = Omit<Order, 'id'>;
export type { CartItem };