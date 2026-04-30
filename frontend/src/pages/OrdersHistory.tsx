import React, { useState, useEffect, useCallback } from 'react';
import { fetchOrders, fetchOrderById } from '../services/api';
import type { Order } from '../types/Order';

interface OrderWithItems extends Order {
  items: Array<{
    id: number;
    product_id: number;
    quantity: number;
    unit_price: number;
    subtotal: number;
    product_name?: string;
  }>;
}

interface OrdersHistoryProps {
  onBack: () => void;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:    { label: 'Pendiente',  color: '#FF6F00' },
  preparing:  { label: 'Preparando', color: '#1976D2' },
  ready:      { label: 'Listo',      color: '#388E3C' },
  delivered:  { label: 'Entregado',  color: '#757575' },
  cancelled:  { label: 'Cancelado',  color: '#D32F2F' },
};

function getStatus(status?: string) {
  const s = (status || 'pending').toLowerCase();
  return STATUS_LABELS[s] ?? { label: status ?? 'Pendiente', color: '#FF6F00' };
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-SV', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function OrdersHistory({ onBack }: OrdersHistoryProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchOrders();
      setOrders(data);
      setError(null);
    } catch {
      setError('No se pudo cargar el historial de pedidos.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carga inicial
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Auto-refresh cada 15 segundos
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(loadOrders, 15000);
    return () => clearInterval(interval);
  }, [autoRefresh, loadOrders]);

  async function handleSelectOrder(order: Order) {
    if (!order.id) return;
    setLoadingDetail(true);
    try {
      const detail = await fetchOrderById(order.id);
      setSelectedOrder(detail as unknown as OrderWithItems);
    } catch {
      setSelectedOrder({ ...order, items: [] });
    } finally {
      setLoadingDetail(false);
    }
  }

  const filtered = filterStatus === 'all'
    ? orders
    : orders.filter(o => (o.status || 'pending').toLowerCase() === filterStatus);

  const totalPending = orders.filter(o => (o.status || 'pending') === 'pending').length;
  const totalToday = orders.filter(o => {
    if (!o.created_at) return false;
    const d = new Date(o.created_at);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length;
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  return (
    <div className="orders-page">
      {/* Header */}
      <header className="orders-header">
        <div className="orders-header-content">
          <button className="back-btn" onClick={onBack}>
            ← Volver al Kiosco
          </button>
          <div className="orders-header-title">
            <img src="/logo.jpeg" alt="Logo" className="orders-logo" />
            <h1>Historial de Pedidos</h1>
          </div>
          <div className="orders-header-actions">
            <label className="auto-refresh-toggle">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={e => setAutoRefresh(e.target.checked)}
              />
              Auto-actualizar
            </label>
            <button className="refresh-btn" onClick={loadOrders}>
              🔄 Actualizar
            </button>
          </div>
        </div>
      </header>

      <div className="orders-body">
        {/* Resumen estadístico */}
        <div className="orders-stats">
          <div className="stat-card stat-pending">
            <span className="stat-number">{totalPending}</span>
            <span className="stat-label">Pendientes</span>
          </div>
          <div className="stat-card stat-today">
            <span className="stat-number">{totalToday}</span>
            <span className="stat-label">Hoy</span>
          </div>
          <div className="stat-card stat-total">
            <span className="stat-number">{orders.length}</span>
            <span className="stat-label">Total pedidos</span>
          </div>
          <div className="stat-card stat-revenue">
            <span className="stat-number">${totalRevenue.toFixed(2)}</span>
            <span className="stat-label">Ingresos totales</span>
          </div>
        </div>

        {/* Filtros por estado */}
        <div className="orders-filters">
          {[
            { key: 'all', label: 'Todos' },
            { key: 'pending', label: 'Pendientes' },
            { key: 'preparing', label: 'Preparando' },
            { key: 'ready', label: 'Listos' },
            { key: 'delivered', label: 'Entregados' },
          ].map(f => (
            <button
              key={f.key}
              className={`filter-btn ${filterStatus === f.key ? 'active' : ''}`}
              onClick={() => setFilterStatus(f.key)}
            >
              {f.label}
              {f.key !== 'all' && (
                <span className="filter-count">
                  {orders.filter(o => (o.status || 'pending').toLowerCase() === f.key).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Contenido principal */}
        <div className="orders-content">
          {/* Lista de pedidos */}
          <div className="orders-list-panel">
            {loading ? (
              <div className="orders-loading">
                <div className="orders-spinner"></div>
                <p>Cargando pedidos...</p>
              </div>
            ) : error ? (
              <div className="orders-error-state">
                <span className="error-emoji">⚠️</span>
                <p>{error}</p>
                <button className="retry-btn" onClick={loadOrders}>Reintentar</button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="orders-empty">
                <span className="empty-emoji">📋</span>
                <p>No hay pedidos{filterStatus !== 'all' ? ' con este estado' : ''}</p>
              </div>
            ) : (
              <div className="orders-list">
                {filtered.map(order => {
                  const st = getStatus(order.status);
                  const isSelected = selectedOrder?.id === order.id;
                  return (
                    <div
                      key={order.id}
                      className={`order-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleSelectOrder(order)}
                    >
                      <div className="order-card-header">
                        <span className="order-id">#{order.id}</span>
                        <span
                          className="order-status-badge"
                          style={{ background: st.color }}
                        >
                          {st.label}
                        </span>
                      </div>
                      <div className="order-card-body">
                        <div className="order-customer">
                          <span className="order-icon">🪑</span>
                          <strong>{order.customer_name || 'Cliente'}</strong>
                        </div>
                        <div className="order-meta">
                          <span className="order-date">{formatDate(order.created_at)}</span>
                          <span className="order-total">${Number(order.total).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Panel de detalle */}
          <div className={`order-detail-panel ${selectedOrder ? 'visible' : ''}`}>
            {!selectedOrder ? (
              <div className="detail-empty">
                <span className="detail-empty-icon">👆</span>
                <p>Selecciona un pedido para ver sus detalles</p>
              </div>
            ) : loadingDetail ? (
              <div className="orders-loading">
                <div className="orders-spinner"></div>
                <p>Cargando detalle...</p>
              </div>
            ) : (
              <div className="order-detail">
                <div className="detail-header">
                  <div>
                    <h2 className="detail-title">Pedido #{selectedOrder.id}</h2>
                    <p className="detail-subtitle">{selectedOrder.customer_name}</p>
                  </div>
                  <button className="close-detail-btn" onClick={() => setSelectedOrder(null)}>✕</button>
                </div>

                <div className="detail-info">
                  <div className="detail-info-row">
                    <span className="detail-info-label">Estado</span>
                    <span
                      className="order-status-badge"
                      style={{ background: getStatus(selectedOrder.status).color }}
                    >
                      {getStatus(selectedOrder.status).label}
                    </span>
                  </div>
                  <div className="detail-info-row">
                    <span className="detail-info-label">Fecha</span>
                    <span>{formatDate(selectedOrder.created_at)}</span>
                  </div>
                </div>

                <div className="detail-items">
                  <h3 className="detail-items-title">Productos</h3>
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    <div className="detail-items-list">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="detail-item">
                          <div className="detail-item-left">
                            <span className="detail-item-qty">×{item.quantity}</span>
                            <span className="detail-item-name">
                              {item.product_name || `Producto #${item.product_id}`}
                            </span>
                          </div>
                          <span className="detail-item-subtotal">${Number(item.subtotal).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="detail-no-items">Sin detalle de productos disponible</p>
                  )}
                </div>

                <div className="detail-total">
                  <span>Total del pedido</span>
                  <span className="detail-total-value">${Number(selectedOrder.total).toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}