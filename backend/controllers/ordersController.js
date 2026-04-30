const { pool } = require('../config/db');

/**
 * Controlador de pedidos - Versión simplificada para esquema inglés
 * Tablas: orders, order_items
 * Columnas exactas: 
 *   orders: id, customer_name, total, status, created_at
 *   order_items: id, order_id, product_id, quantity, unit_price, subtotal
 */

/**
 * Crear un nuevo pedido
 * Este endpoint recibe los datos del carrito y los guarda en MySQL
 */
const createOrder = async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 POST /orders - Creando nuevo pedido');
  console.log('========================================');
  
  // Log de los datos recibidos del frontend
  console.log('📥 Datos recibidos del frontend:');
  console.log(JSON.stringify(req.body, null, 2));
  
  const { customer_name, items, total } = req.body;
  
  // Validación 1: Verificar que hay items
  if (!items || !Array.isArray(items) || items.length === 0) {
    console.log('❌ ERROR: No hay productos en el pedido');
    return res.status(400).json({
      success: false,
      message: 'El pedido debe contener al menos un producto'
    });
  }
  
  // Validación 2: Verificar que hay total
  if (!total || total <= 0) {
    console.log('❌ ERROR: Total inválido:', total);
    return res.status(400).json({
      success: false,
      message: 'El total del pedido debe ser mayor a 0'
    });
  }
  
  console.log('✅ Validaciones pasadas');
  console.log('📋 Resumen del pedido:');
  console.log('   - Cliente:', customer_name || 'Cliente Kiosko');
  console.log('   - Productos:', items.length);
  console.log('   - Total:', total);
  
  // Obtener conexión para transacción
  let connection;
  try {
    connection = await pool.getConnection();
    console.log('✅ Conexión a MySQL obtenida');
    
    // Iniciar transacción
    await connection.beginTransaction();
    console.log('🔄 Transacción iniciada');
    
    // ========================================
    // INSERTAR EN TABLA orders
    // ========================================
    console.log('\n📝 Insertando en tabla orders...');
    
    const orderQuery = `
      INSERT INTO orders (customer_name, total, status) 
      VALUES (?, ?, ?)
    `;
    const orderValues = [customer_name || 'Cliente Kiosko', total, 'pending'];
    
    console.log('   Query:', orderQuery);
    console.log('   Values:', orderValues);
    
    const [orderResult] = await connection.execute(orderQuery, orderValues);
    
    const orderId = orderResult.insertId;
    console.log('✅ Orden insertada exitosamente!');
    console.log('   - ID de orden:', orderId);
    
    // ========================================
    // INSERTAR EN TABLA order_items
    // ========================================
    console.log('\n📝 Insertando productos en order_items...');
    
    const itemsQuery = `
      INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const subtotal = item.quantity * item.unit_price;
      
      console.log(`   Producto ${i + 1}:`, {
        order_id: orderId,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: subtotal
      });
      
      await connection.execute(itemsQuery, [
        orderId,
        item.product_id,
        item.quantity,
        item.unit_price,
        subtotal
      ]);
      
      console.log(`   ✅ Producto ${i + 1} insertado`);
    }
    
    // Confirmar transacción
    await connection.commit();
    console.log('\n✅ Transacción confirmada');
    
    // Verificar que se guardó
    console.log('\n🔍 Verificando pedido en base de datos...');
    const [verifyOrder] = await connection.execute(
      'SELECT * FROM orders WHERE id = ?',
      [orderId]
    );
    const [verifyItems] = await connection.execute(
      'SELECT * FROM order_items WHERE order_id = ?',
      [orderId]
    );
    
    console.log('   - Orden encontrada:', verifyOrder.length > 0);
    console.log('   - Items encontrados:', verifyItems.length);
    
    console.log('\n========================================');
    console.log('🎉 PEDIDO CREADO EXITOSAMENTE');
    console.log('========================================');
    
    // Responder al frontend
    res.status(201).json({
      success: true,
      message: 'Pedido creado exitosamente',
      data: {
        id: orderId,
        customer_name: customer_name || 'Cliente Kiosko',
        total: total,
        status: 'pending',
        items_count: items.length
      }
    });
    
  } catch (error) {
    // Rollback en caso de error
    if (connection) {
      await connection.rollback();
      console.log('🔄 Rollback realizado');
    }
    
    console.error('\n❌ ERROR AL CREAR PEDIDO:');
    console.error('   Mensaje:', error.message);
    console.error('   Código:', error.code);
    console.error('   Stack:', error.stack);
    
    res.status(500).json({
      success: false,
      message: 'Error al crear el pedido',
      error: error.message
    });
    
  } finally {
    // Liberar conexión
    if (connection) {
      connection.release();
      console.log('🔌 Conexión liberada');
    }
  }
};

/**
 * Obtener todos los pedidos
 */
const getOrders = async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 GET /orders - Obteniendo todos los pedidos');
  console.log('========================================');
  
  try {
    const query = 'SELECT * FROM orders ORDER BY created_at DESC';
    console.log('📝 Query:', query);
    
    const [rows] = await pool.execute(query);
    
    console.log('✅ Pedidos obtenidos:', rows.length);
    console.log('📦 Datos:', JSON.stringify(rows, null, 2));
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error al obtener pedidos',
      error: error.message
    });
  }
};

/**
 * Obtener un pedido por ID
 */
const getOrderById = async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 GET /orders/:id - Obteniendo pedido', req.params.id);
  console.log('========================================');
  
  try {
    const { id } = req.params;
    
    // Obtener orden
    const [orderRows] = await pool.execute(
      'SELECT * FROM orders WHERE id = ?',
      [id]
    );
    
    if (orderRows.length === 0) {
      console.log('❌ Orden no encontrada');
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }
    
    // Obtener items
    const [itemRows] = await pool.execute(
      'SELECT * FROM order_items WHERE order_id = ?',
      [id]
    );
    
    console.log('✅ Orden encontrada:', orderRows[0]);
    console.log('   Items:', itemRows.length);
    
    res.json({
      success: true,
      data: {
        ...orderRows[0],
        items: itemRows
      }
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error al obtener orden',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById
};
