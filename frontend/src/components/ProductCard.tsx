import React from 'react';
import type { Product } from '../types/Product';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

/**
 * Safe price formatter - handles undefined, string, or number
 */
function formatPrice(price: unknown): string {
  if (price === undefined || price === null) {
    return '0.00';
  }
  const num = Number(price);
  if (isNaN(num)) {
    return '0.00';
  }
  return num.toFixed(2);
}

/**
 * ProductCard Component
 * Displays individual product information with image, name, description, price, and add to cart button
 */
export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  // Get placeholder image URL based on product name
  const imageUrl = getProductImage(product.name);

  return (
    <div className="product-card">
      <div className="product-image-container">
        <img 
          src={imageUrl} 
          alt={product.name || 'Product'}
          className="product-image"
          onError={(e) => {
            // Fallback to a default image if the API fails
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=300&fit=crop';
          }}
        />
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name || 'Unnamed Product'}</h3>
        <div className="product-footer">
          <span className="product-price">${formatPrice(product.price)}</span>
          <button 
            className="add-to-cart-btn"
            onClick={() => onAddToCart(product)}
          >
            <span className="btn-icon">+</span>
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Get a placeholder image URL based on product name
 */
function getProductImage(productName: string | undefined): string {
  const name = (productName || '').toLowerCase();
  
  // Map product names to specific images
  if (name.includes('espresso') || name.includes('latte') || name.includes('capuccino')) {
    return 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=300&fit=crop';
  }
  if (name.includes('frappé') || name.includes('frappe')) {
    return 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&h=300&fit=crop';
  }
  if (name.includes('chocolate')) {
    return 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=300&h=300&fit=crop';
  }
  if (name.includes('postel') || name.includes('cheesecake') || name.includes('galleta')) {
    return 'https://images.unsplash.com/photo-1559620192-032c4bc4674e?w=300&h=300&fit=crop';
  }
  if (name.includes('sandwich') || name.includes('croissant')) {
    return 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=300&h=300&fit=crop';
  }
  if (name.includes('té') || name.includes('verde')) {
    return 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=300&h=300&fit=crop';
  }
  if (name.includes('licuado') || name.includes('fresa')) {
    return 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=300&h=300&fit=crop';
  }
  if (name.includes('horchata')) {
    return 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=300&h=300&fit=crop';
  }
  
  // Default to coffee image
  return 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=300&fit=crop';
}
