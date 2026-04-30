const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');

/**
 * Rutas de depuración
 * Útiles para verificar que los datos se guardan correctamente en MySQL
 */

/**
 * GET /debug/orders
 * Devuelve todas las órdenes guardadas en MySQL
 */
router.get('/orders', async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 GET /debug/orders - Verificando pedidos en MySQL');
  console.log('========================================');
  
  try {
    // Obtener todas las órdenes
    const [orders] = await pool.execute(`
      SELECT * FROM orders ORDER BY created_at DESC
    `);
    
    console.log('📋 Órdenes encontradas:', orders.length);
    
    // Obtener los items de cada orden
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await pool.execute(
          'SELECT * FROM order_items WHERE order_id = ?',
          [order.id]
        );
        return {
          ...order,
          items
        };
      })
    );
    
    console.log('📦 Datos completos:', JSON.stringify(ordersWithItems, null, 2));
    
    res.json({
      success: true,
      message: `Se encontraron ${orders.length} pedidos en la base de datos`,
      count: orders.length,
      data: ordersWithItems
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error al obtener pedidos',
      error: error.message
    });
  }
});

/**
 * GET /debug/tables
 * Muestra todas las tablas en la base de datos
 */
router.get('/tables', async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 GET /debug/tables');
  console.log('========================================');
  
  try {
    const [tables] = await pool.execute(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = 'cafeteria_kiosko'
      ORDER BY TABLE_NAME
    `);
    
    console.log('📋 Tablas encontradas:', tables.length);
    res.json({
      success: true,
      tables: tables.map(t => t.TABLE_NAME)
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /debug/verify-db
 * Verifica la conexión a MySQL y muestra el estado
 */
router.get('/verify-db', async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 GET /debug/verify-db - Verificando conexión a MySQL');
  console.log('========================================');
  
  try {
    // Verificar conexión
    const connection = await pool.getConnection();
    console.log('✅ Conexión a MySQL: OK');
    
    // Contar registros en cada tabla
    const [categoriesCount] = await connection.execute('SELECT COUNT(*) as count FROM categories');
    const [productsCount] = await connection.execute('SELECT COUNT(*) as count FROM products');
    const [ordersCount] = await connection.execute('SELECT COUNT(*) as count FROM orders');
    const [orderItemsCount] = await connection.execute('SELECT COUNT(*) as count FROM order_items');
    
    connection.release();
    
    const result = {
      success: true,
      connection: 'OK',
      tables: {
        categories: categoriesCount[0].count,
        products: productsCount[0].count,
        orders: ordersCount[0].count,
        order_items: orderItemsCount[0].count
      }
    };
    
    console.log('📊 Estado de tablas:', result.tables);
    
    res.json(result);
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      success: false,
      connection: 'ERROR',
      error: error.message
    });
  }
});

/**
 * POST /debug/test-order
 * Crea un pedido de prueba directamente (para testing)
 */
router.post('/test-order', async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 POST /debug/test-order - Creando pedido de prueba');
  console.log('========================================');
  
  const testOrder = {
    customer_name: 'Cliente Prueba',
    items: [
      { product_id: 1, quantity: 2, unit_price: 25.00 },
      { product_id: 2, quantity: 1, unit_price: 35.00 }
    ],
    total: 85.00
  };
  
  console.log('📥 Pedido de prueba:', JSON.stringify(testOrder, null, 2));
  
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    
    // Insertar orden
    const [orderResult] = await connection.execute(
      'INSERT INTO orders (customer_name, total, status) VALUES (?, ?, ?)',
      [testOrder.customer_name, testOrder.total, 'pending']
    );
    
    const orderId = orderResult.insertId;
    console.log('✅ Orden creada con ID:', orderId);
    
    // Insertar items
    for (const item of testOrder.items) {
      const subtotal = item.quantity * item.unit_price;
      await connection.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.unit_price, subtotal]
      );
    }
    
    await connection.commit();
    
    console.log('✅ Pedido de prueba guardado exitosamente');
    
    res.json({
      success: true,
      message: 'Pedido de prueba creado correctamente',
      orderId: orderId
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('❌ Error:', error.message);
    res.status(500).json({ error: error.message });
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
