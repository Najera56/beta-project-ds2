import React from 'react';
import type { Category } from '../types/Category';

interface CategoryListProps {
  categories: Category[];
  selectedCategory: number | null;
  onSelectCategory: (categoryId: number | null) => void;
}

/**
 * CategoryList Component
 * Displays categories as a sidebar menu for filtering products
 */
export function CategoryList({ categories, selectedCategory, onSelectCategory }: CategoryListProps) {
  return (
    <div className="category-list">
      <h2 className="category-title">Categorías</h2>
      <ul className="category-menu">
        <li 
          className={`category-item ${selectedCategory === null ? 'active' : ''}`}
          onClick={() => onSelectCategory(null)}
        >
          <span className="category-icon">☕</span>
          <span className="category-name">Todos</span>
        </li>
{Array.from(new Set(categories.map(c => c.id))).map(id => {
            const category = categories.find(c => c.id === id);
            if (!category) return null;
            return (

          <li
            key={category.id}
            className={`category-item ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => onSelectCategory(category.id)}
          >
            <span className="category-icon">
              {getCategoryIcon(category.name)}
            </span>
            <span className="category-name">{category.name}</span>
          </li>
            );
          }).filter(Boolean)}
      </ul>
    </div>
  );
}

/**
 * Get an icon based on the category name
 */
function getCategoryIcon(categoryName: string): string {
  const name = categoryName.toLowerCase();
  if (name.includes('caliente') || name.includes('café')) return '☕';
  if (name.includes('fría') || name.includes('frappé')) return '🧊';
  if (name.includes('postre') || name.includes('dulce')) return '🍰';
  if (name.includes('snack') || name.includes('sandwich')) return '🥪';
  return '🍽️';
}
