import React from 'react';
import type { CartItem } from '../types/Order';

interface CartProps {
  cart: CartItem[];
  tableNumber: string;
  onTableNumberChange: (value: string) => void;
  onIncreaseQuantity: (productId: number) => void;
  onDecreaseQuantity: (productId: number) => void;
  onRemoveFromCart: (productId: number) => void;
  onConfirmOrder: () => void;
  isProcessing: boolean;
}

/**
 * Componente Carrito - COFFEE CONNECT (ESPAÑOL)
 * Muestra los productos seleccionados, controles de cantidad y precio total
 * Incluye input obligatorio para número de mesa (solo números)
 */
export function Cart({ 
  cart, 
  tableNumber,
  onTableNumberChange,
  onIncreaseQuantity, 
  onDecreaseQuantity, 
  onRemoveFromCart,
  onConfirmOrder,
  isProcessing
}: CartProps) {
  // Calcular total y cantidad de items
  const total = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Validar número de mesa
  const isTableNumberValid = tableNumber !== '' && /^\d+$/.test(tableNumber);
  const isOrderValid = cart.length > 0 && isTableNumberValid;

  return (
    <div className="cart">
      <div className="cart-header">
        <h2 className="cart-title">🛒 Carrito</h2>
        <span className="cart-count">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
      </div>

      <div className="cart-items">
        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">🛒</div>
            <p className="cart-empty-message">Tu carrito está vacío</p>
            <p className="cart-empty-submessage">Agrega productos del menú</p>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.product.id} className="cart-item">
              <div className="cart-item-info">
                <h4 className="cart-item-name">{item.product.name}</h4>
                <p className="cart-item-price">${item.product.price.toFixed(2)} c/u</p>
              </div>
              <div className="cart-item-controls">
                <div className="quantity-controls">
                  <button 
                    className="quantity-btn decrease"
                    onClick={() => onDecreaseQuantity(item.product.id)}
                    disabled={item.quantity <= 1}
                  >
                    −
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button 
                    className="quantity-btn increase"
                    onClick={() => onIncreaseQuantity(item.product.id)}
                  >
                    +
                  </button>
                </div>
                <div className="cart-item-subtotal">
                  ${item.subtotal.toFixed(2)}
                </div>
                <button 
                  className="remove-btn"
                  onClick={() => onRemoveFromCart(item.product.id)}
                  title="Eliminar"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

{cart.length > 0 && (
        <div className="cart-footer">
          <div className="mesa-input-group compact">
            <label className="mesa-label sr-only" htmlFor="tableNumber">Mesa</label>
            <input
              id="tableNumber"
              type="text"
              className={`mesa-input compact ${!isTableNumberValid ? 'invalid' : ''}`}
              value={tableNumber}
              onChange={(e) => onTableNumberChange(e.target.value.replace(/\D/g, ''))}
              placeholder="Mesa"
              maxLength={3}
              disabled={isProcessing}
            />
            {!isTableNumberValid && (
              <span className="mesa-error">Solo #</span>
            )}
          </div>
          <div className="cart-total">
            <span className="total-label">Total:</span>
            <span className="total-value">${total.toFixed(2)}</span>
          </div>
          <button 
            className="confirm-order-btn"
            onClick={onConfirmOrder}
            disabled={!isOrderValid || isProcessing}
          >
            {isProcessing ? (
              <>
                <span className="spinner"></span>
                Procesando...
              </>
            ) : (
              <>
                ✓ Confirmar Pedido
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
