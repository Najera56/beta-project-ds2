import React from 'react';
import type { Product } from '../types/Product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
}

/**
 * ProductGrid Component
 * Displays a grid of product cards
 * Defensive: handles undefined or non-array products
 */
export function ProductGrid({ products, onAddToCart }: ProductGridProps) {
  // Defensive: ensure products is always an array
  const safeProducts = Array.isArray(products) ? products : [];
  
  if (safeProducts.length === 0) {
    return (
      <div className="product-grid-empty">
        <div className="empty-icon">🔍</div>
        <p className="empty-message">No se encontraron productos</p>
        <p className="empty-submessage">Intenta con otra búsqueda o categoría</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {safeProducts.map((product) => (
        <ProductCard 
          key={product?.id} 
          product={product} 
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}
