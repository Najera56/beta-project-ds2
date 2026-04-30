/**
 * OrderItem type representing an item in an order
 */
export interface OrderItem {
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

/**
 * CartItem type representing a product in the shopping cart
 */
export interface CartItem {
  product: import('./Product').Product;
  quantity: number;
  subtotal: number;
}

/**
 * Order type representing a complete order
 */
export interface Order {
  id?: number;
  customer_name: string;
  items: OrderItem[];
  total: number;
  status?: string;
  created_at?: string;
}

/**
 * API response for order creation
 */
export interface OrderResponse {
  id: number;
  customer_name: string;
  total: number;
  status: string;
  created_at: string;
}
