const { pool } = require('../config/db');

/**
 * Controlador de productos
 * Tablas: categories, products
 * 
 * NOTA: Este proyecto usa nombres de tablas en INGLÉS:
 * - categories (id, name, description, created_at)
 * - products (id, name, description, price, image, category_id, active, created_at)
 */

/**
 * Obtener todos los productos activos con su categoría
 */
const getProducts = async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 GET /products - Obteniendo productos');
  console.log('========================================');
  
  try {
    // Query para obtener productos con información de categoría
    const query = `
      SELECT DISTINCT
        p.id,
        p.name,
        p.description,
        p.price,
        p.image,
        p.category_id,
        p.active,
        p.created_at,
        c.name as category_name
      FROM products p
      INNER JOIN categories c ON p.category_id = c.id
      WHERE p.active = 1
      ORDER BY c.name, p.name
    `;
    
    console.log('📝 Query:', query);
    
    const [rows] = await pool.execute(query);
    
    console.log('✅ Productos obtenidos:', rows.length);
    console.log('📦 Primer producto:', rows.length > 0 ? rows[0] : 'ninguno');
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error al obtener productos',
      error: error.message
    });
  }
};

/**
 * Obtener todas las categorías
 */
const getCategories = async (req, res) => {
  console.log('\n========================================');
  console.log('🔔 GET /categories - Obteniendo categorías');
  console.log('========================================');
  
  try {
    const query = 'SELECT DISTINCT id, name, description, created_at FROM categories ORDER BY name';
    
    console.log('📝 Query:', query);
    
    const [rows] = await pool.execute(query);
    
    console.log('✅ Categorías obtenidas:', rows.length);
    console.log('📦 Datos:', JSON.stringify(rows, null, 2));
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error al obtener categorías',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getCategories
};
