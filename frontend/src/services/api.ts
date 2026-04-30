/**
 * API Service for interacting with the Coffee Shop Kiosk backend
 * Base URL: http://localhost:3000
 */
import type { Category } from '../types/Category';
import type { Product } from '../types/Product';
import type { Order, OrderResponse } from '../types/Order';

const BASE_URL = 'http://localhost:3000';

/**
 * Helper function to extract data from API response
 * Handles both direct array and { success: true, data: [...] } formats
 */
function extractData<T>(response: unknown): T[] {
  // If it's an array, return it directly
  if (Array.isArray(response)) {
    return response as T[];
  }
  
  // If it has a data property, use that
  if (response && typeof response === 'object' && 'data' in response) {
    const data = (response as { data: unknown }).data;
    if (Array.isArray(data)) {
      return data as T[];
    }
  }
  
  // Return empty array as fallback
  console.warn('Unexpected API response format:', response);
  return [];
}

/**
 * Helper to convert price to number (handles string from MySQL)
 */
function convertPrice(price: unknown): number {
  if (price === undefined || price === null) {
    return 0;
  }
  const num = Number(price);
  return isNaN(num) ? 0 : num;
}

/**
 * Fetch all categories from the API
 */
export async function fetchCategories(): Promise<Category[]> {
  try {
    console.log('[API] Fetching categories from:', `${BASE_URL}/categories`);
    const response = await fetch(`${BASE_URL}/categories`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const rawData = await response.json();
    console.log('[API] Raw categories response:', rawData);
    
    const categories = extractData<Category>(rawData);
    console.log('[API] Parsed categories:', categories);
    return categories;
  } catch (error) {
    console.error('[API] Error fetching categories:', error);
    throw error;
  }
}

/**
 * Fetch all products from the API
 */
export async function fetchProducts(): Promise<Product[]> {
  try {
    console.log('[API] Fetching products from:', `${BASE_URL}/products`);
    const response = await fetch(`${BASE_URL}/products`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const rawData = await response.json();
    console.log('[API] Raw products response:', rawData);
    
    // Extract and transform products
    const products = extractData<Product>(rawData).map(product => ({
      ...product,
      // Ensure price is always a number
      price: convertPrice(product.price)
    }));
    
    console.log('[API] Parsed products:', products);
    return products;
  } catch (error) {
    console.error('[API] Error fetching products:', error);
    throw error;
  }
}

/**
 * Submit a new order to the API
 */
export async function createOrder(order: Order): Promise<OrderResponse> {
  try {
    console.log('[API] Creating order:', order);
    const response = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(order),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const rawData = await response.json();
    console.log('[API] Order response:', rawData);
    
    // Handle both response formats
    if (rawData && typeof rawData === 'object' && 'data' in rawData) {
      return (rawData as { data: OrderResponse }).data;
    }
    
    return rawData as OrderResponse;
  } catch (error) {
    console.error('[API] Error creating order:', error);
    throw error;
  }
}

/**
 * Fetch all orders from the API
 */
export async function fetchOrders(): Promise<Order[]> {
  try {
    console.log('[API] Fetching orders from:', `${BASE_URL}/orders`);
    const response = await fetch(`${BASE_URL}/orders`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    const orders = extractData<Order>(data);
    console.log('[API] Parsed orders:', orders);
    return orders;
  } catch (error) {
    console.error('[API] Error fetching orders:', error);
    throw error;
  }
}

/**
 * Fetch a single order by ID
 */
export async function fetchOrderById(id: number): Promise<Order> {
  try {
    console.log('[API] Fetching order by ID:', id);
    const response = await fetch(`${BASE_URL}/orders/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('[API] Error fetching order:', error);
    throw error;
  }
}
