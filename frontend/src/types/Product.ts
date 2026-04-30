/**
 * Product type representing a menu item
 */
export interface Product {
  id: number;
  name: string;
  price: number;
  category_id: number;
  image?: string;
  description?: string;
  active?: boolean;
  created_at?: string;
}
