import React, { useState, useEffect, useMemo } from 'react';
import type { Category } from '../types/Category';
import type { Product } from '../types/Product';
import type { CartItem, Order } from '../types/Order';
import { CategoryList } from '../components/CategoryList';
import { ProductGrid } from '../components/ProductGrid';
import { SearchBar } from '../components/SearchBar';
import { Cart } from '../components/Cart';
import { fetchCategories, fetchProducts, createOrder } from '../services/api';

interface KioskProps {
  onViewOrders: () => void;
}

/**
 * Componente Kiosco - COFFEE CONNECT
 * Página principal del sistema de kiosco
 * Layout: Izquierda - Categorías, Centro - Productos, Derecha - Carrito
 */
export function Kiosk({ onViewOrders }: KioskProps) {
  // Estados principales
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tableNumber, setTableNumber] = useState('');
  
  // Estado para filtros
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Estado para procesar pedido
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Estado de carga
  const [isLoading, setIsLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setIsLoading(true);
      setLoadingError(null);
      const [categoriesData, productsData] = await Promise.all([
        fetchCategories(),
        fetchProducts()
      ]);
      setCategories(categoriesData);
      setProducts(productsData);
    } catch {
      setLoadingError('Error al cargar los datos. Verifica que el servidor esté funcionando.');
    } finally {
      setIsLoading(false);
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const categoryMatch = selectedCategory === null || product.category_id === selectedCategory;
      const searchMatch = searchTerm === '' || 
        product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const priceMatch = product.price <= 4.99;
      return categoryMatch && searchMatch && priceMatch;
    });
  }, [products, selectedCategory, searchTerm]);

  const availableCategories = useMemo(() => {
    const catMap = new Map();
    categories.forEach(cat => {
      if (products.some(p => p.category_id === cat.id)) {
        catMap.set(cat.id, cat);
      }
    });
    return Array.from(catMap.values());
  }, [categories, products]);

  function handleAddToCart(product: Product) {
    setCart(currentCart => {
      const existingItem = currentCart.find(item => item.product.id === product.id);
      if (existingItem) {
        const newQuantity = existingItem.quantity + 1;
        return currentCart.map(item => 
          item.product.id === product.id
            ? { ...item, quantity: newQuantity, subtotal: newQuantity * product.price }
            : item
        );
      } else {
        return [...currentCart, { product, quantity: 1, subtotal: product.price }];
      }
    });
    setError(null);
  }

  function handleIncreaseQuantity(productId: number) {
    setCart(currentCart =>
      currentCart.map(item =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.product.price }
          : item
      )
    );
  }

  function handleDecreaseQuantity(productId: number) {
    setCart(currentCart =>
      currentCart.map(item =>
        item.product.id === productId && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1, subtotal: (item.quantity - 1) * item.product.price }
          : item
      )
    );
  }

  function handleRemoveFromCart(productId: number) {
    setCart(currentCart => currentCart.filter(item => item.product.id !== productId));
  }

  async function handleConfirmOrder() {
    if (cart.length === 0) return;

    if (!tableNumber || !/^\d+$/.test(tableNumber)) {
      setError('Por favor ingresa un número de mesa válido (solo números)');
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    try {
      const order: Order = {
        customer_name: `Mesa ${tableNumber}`,
        items: cart.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          unit_price: item.product.price,
          subtotal: item.subtotal
        })),
        total: cart.reduce((sum, item) => sum + item.subtotal, 0)
      };
      
      await createOrder(order);
      setOrderSuccess(true);
      setCart([]);
      setTableNumber('');
      setTimeout(() => setOrderSuccess(false), 3000);
      
    } catch {
      setError('Error al crear el pedido. Por favor intenta de nuevo.');
    } finally {
      setIsProcessing(false);
    }
  }

  if (isLoading) {
    return (
      <div className="kiosk-loading">
        <div className="loading-spinner"></div>
        <p className="loading-message">Cargando menú...</p>
      </div>
    );
  }

  if (loadingError) {
    return (
      <div className="kiosk-error">
        <div className="error-icon">⚠️</div>
        <p className="error-message">{loadingError}</p>
        <button className="retry-btn" onClick={loadData}>Reintentar</button>
      </div>
    );
  }

  return (
    <div className="kiosk">
      {/* Notificación de éxito */}
      {orderSuccess && (
        <div className="order-success-notification">
          <div className="success-icon">✓</div>
          <p className="success-message">¡Pedido creado exitosamente!</p>
        </div>
      )}

      {/* Notificación de error */}
      {error && (
        <div className="order-error-notification">
          <div className="error-icon">⚠️</div>
          <p className="error-message">{error}</p>
        </div>
      )}

      {/* Header */}
      <header className="kiosk-header">
        <div className="header-content">
          <img src="/logo.jpeg" alt="Coffee Connect Logo" className="logo" />
          <h1 className="business-title">COFFEE CONNECT</h1>
          <button className="view-orders-btn" onClick={onViewOrders}>
            📋 Ver Pedidos
          </button>
        </div>
      </header>

      {/* Sidebar izquierdo - Categorías */}
      <aside className="kiosk-sidebar">
        <CategoryList
          categories={availableCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </aside>

      {/* Centro - Productos */}
      <main className="kiosk-main">
        <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
        <ProductGrid products={filteredProducts} onAddToCart={handleAddToCart} />
      </main>

      {/* Sidebar derecho - Carrito */}
      <aside className="kiosk-cart">
        <Cart
          cart={cart}
          tableNumber={tableNumber}
          onTableNumberChange={setTableNumber}
          onIncreaseQuantity={handleIncreaseQuantity}
          onDecreaseQuantity={handleDecreaseQuantity}
          onRemoveFromCart={handleRemoveFromCart}
          onConfirmOrder={handleConfirmOrder}
          isProcessing={isProcessing}
        />
      </aside>
    </div>
  );
}